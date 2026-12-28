import { eq, sql } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { profiles, roles, schema, users } from './schema';

let pool: Pool | undefined;
let db: Database | undefined;
let schemaPromise: Promise<void> | undefined;

export type Database = NodePgDatabase<typeof schema>;
export type DatabaseTransaction = Parameters<Parameters<Database['transaction']>[0]>[0];

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL must be configured.');
  }

  pool ??= new Pool({ connectionString });
  return pool;
}

async function migrateSchema(): Promise<void> {
  const client = await getPool().connect();
  const migrationDb = drizzle(client, { schema });

  try {
    await client.query('BEGIN');
    await migrationDb.execute(sql`SELECT pg_advisory_xact_lock(${73142026}::bigint)`);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "role" (
        id SMALLSERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE CHECK (name IN ('user', 'admin'))
      )
    `);
    await migrationDb
      .insert(roles)
      .values([{ name: 'user' }, { name: 'admin' }])
      .onConflictDoNothing();
    await client.query(`
      CREATE TABLE IF NOT EXISTS "user" (
        id SERIAL PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role_id SMALLINT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(`
      ALTER TABLE "user" ADD COLUMN IF NOT EXISTS role_id SMALLINT
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "profile" (
        user_id INTEGER PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
        bio TEXT,
        image TEXT
      )
    `);
    const legacyUsers = await migrationDb
      .select({
        id: users.id,
        roleId: users.roleId,
        role: sql<string | null>`to_jsonb(${users}) ->> 'role'`,
        bio: sql<string | null>`to_jsonb(${users}) ->> 'bio'`,
        image: sql<string | null>`to_jsonb(${users}) ->> 'image'`,
      })
      .from(users);
    for (const account of legacyUsers) {
      if (account.roleId === null) {
        const [role] = await migrationDb
          .select({ id: roles.id })
          .from(roles)
          .where(eq(roles.name, account.role === 'admin' ? 'admin' : 'user'))
          .limit(1);
        if (role) {
          await migrationDb.update(users).set({ roleId: role.id }).where(eq(users.id, account.id));
        }
      }
      if (account.bio !== null || account.image !== null) {
        await migrationDb
          .insert(profiles)
          .values({ userId: account.id, bio: account.bio, image: account.image })
          .onConflictDoNothing();
      }
    }
    await client.query(`
      ALTER TABLE "user"
        DROP COLUMN IF EXISTS bio,
        DROP COLUMN IF EXISTS image,
        DROP COLUMN IF EXISTS role
    `);
    await client.query(`
      ALTER TABLE "user" ALTER COLUMN role_id SET NOT NULL
    `);
    await client.query(`
      DO $migration$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_constraint
          WHERE conrelid = '"user"'::regclass
            AND conname = 'user_role_id_fkey'
        ) THEN
          ALTER TABLE "user"
            ADD CONSTRAINT user_role_id_fkey
            FOREIGN KEY (role_id) REFERENCES "role"(id);
        END IF;
      END
      $migration$
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "article" (
        id SERIAL PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        body TEXT NOT NULL,
        author_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "tag" (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "article_tag" (
        article_id INTEGER NOT NULL REFERENCES "article"(id) ON DELETE CASCADE,
        tag_id INTEGER NOT NULL REFERENCES "tag"(id) ON DELETE CASCADE,
        PRIMARY KEY (article_id, tag_id)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "favorite" (
        article_id INTEGER NOT NULL REFERENCES "article"(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (article_id, user_id)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "follow" (
        follower_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        followed_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (follower_id, followed_id),
        CHECK (follower_id <> followed_id)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "comment" (
        id SERIAL PRIMARY KEY,
        body TEXT NOT NULL,
        article_id INTEGER NOT NULL REFERENCES "article"(id) ON DELETE CASCADE,
        author_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "product_favorite" (
        product_id TEXT NOT NULL,
        user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (product_id, user_id)
      )
    `);
    await client.query('COMMIT');
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('Failed to roll back the RealWorld schema migration:', rollbackError);
    }
    throw error;
  } finally {
    client.release();
  }
}

export async function initializeDatabase(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = migrateSchema().catch((error: unknown) => {
      schemaPromise = undefined;
      throw error;
    });
  }

  await schemaPromise;
}

export async function getDatabase(): Promise<Database> {
  await initializeDatabase();
  db ??= drizzle(getPool(), { schema });
  return db;
}

export async function withTransaction<T>(
  operation: (transaction: DatabaseTransaction) => Promise<T>
): Promise<T> {
  const database = await getDatabase();
  return database.transaction(operation);
}
