import {
  Pool,
  type PoolClient,
  type QueryResultRow,
} from 'pg';

let pool: Pool | undefined;
let schemaPromise: Promise<void> | undefined;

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

  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [73142026]);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "role" (
        id SMALLSERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE CHECK (name IN ('user', 'admin'))
      )
    `);
    await client.query(`
      INSERT INTO "role" (name)
      VALUES ('user'), ('admin')
      ON CONFLICT (name) DO NOTHING
    `);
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
      UPDATE "user" AS account
      SET role_id = roles.id
      FROM "role" AS roles
      WHERE account.role_id IS NULL
        AND roles.name = CASE
          WHEN to_jsonb(account)->>'role' = 'admin' THEN 'admin'
          ELSE 'user'
        END
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS "profile" (
        user_id INTEGER PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
        bio TEXT,
        image TEXT
      )
    `);
    await client.query(`
      INSERT INTO "profile" (user_id, bio, image)
      SELECT id, to_jsonb(account)->>'bio', to_jsonb(account)->>'image'
      FROM "user" AS account
      WHERE to_jsonb(account) ? 'bio' OR to_jsonb(account) ? 'image'
      ON CONFLICT (user_id) DO NOTHING
    `);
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

export async function query<T extends QueryResultRow>(
  text: string,
  values: unknown[] = []
): Promise<T[]> {
  await initializeDatabase();
  const result = await getPool().query<T>(text, values);
  return result.rows;
}

export async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>
): Promise<T> {
  await initializeDatabase();
  const client = await getPool().connect();

  try {
    await client.query('BEGIN');
    const result = await operation(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('Failed to roll back a RealWorld API transaction:', rollbackError);
    }
    throw error;
  } finally {
    client.release();
  }
}
