import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  inArray,
  ne,
} from 'drizzle-orm';
import { Router, type Response } from 'express';
import type { Database, DatabaseTransaction } from '../shared/database';
import { getDatabase } from '../shared/database';
import { optionalAuth, requireAuth } from '../shared/auth.middleware';
import {
  articles,
  articleTags,
  favorites,
  follows,
  profiles,
  tags,
  users,
} from '../shared/schema';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

type ArticleDatabase = Database | DatabaseTransaction;

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function queryValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function pagination(value: unknown, fallback: number, maximum: number): number | undefined {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed <= maximum ? parsed : undefined;
}

function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 180)
    .replace(/-$/, '') || 'article';
}

function validTags(value: unknown): string[] | undefined {
  if (value === undefined) {
    return [];
  }
  if (
    !Array.isArray(value) ||
    value.some((tag) => typeof tag !== 'string' || tag.trim().length === 0 || tag.length > 100)
  ) {
    return undefined;
  }
  return [...new Set(value.map((tag: string) => tag.trim()))];
}

function formatArticle(article: {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: Date;
  updatedAt: Date;
  favorited: boolean;
  favoritesCount: number;
  authorUsername: string;
  authorBio: string | null;
  authorImage: string | null;
  authorFollowing: boolean;
}) {
  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList: article.tagList,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
    favorited: article.favorited,
    favoritesCount: article.favoritesCount,
    author: {
      username: article.authorUsername,
      bio: article.authorBio,
      image: article.authorImage,
      following: article.authorFollowing,
    },
  };
}

const articleSelection = {
  id: articles.id,
  slug: articles.slug,
  title: articles.title,
  description: articles.description,
  body: articles.body,
  authorId: articles.authorId,
  createdAt: articles.createdAt,
  updatedAt: articles.updatedAt,
  authorUsername: users.username,
  authorBio: profiles.bio,
  authorImage: profiles.image,
};

type ArticleRecord = Awaited<ReturnType<typeof selectArticles>>[number];

function selectArticles(database: ArticleDatabase) {
  return database
    .select(articleSelection)
    .from(articles)
    .innerJoin(users, eq(users.id, articles.authorId))
    .leftJoin(profiles, eq(profiles.userId, users.id));
}

async function formatArticles(
  database: ArticleDatabase,
  rows: ArticleRecord[],
  viewerId: number
) {
  if (rows.length === 0) {
    return [];
  }

  const articleIds = rows.map(({ id }) => id);
  const authorIds = [...new Set(rows.map(({ authorId }) => authorId))];
  const [tagRows, favoriteCounts, viewerFavorites, followedAuthors] = await Promise.all([
    database
      .select({ articleId: articleTags.articleId, name: tags.name })
      .from(articleTags)
      .innerJoin(tags, eq(tags.id, articleTags.tagId))
      .where(inArray(articleTags.articleId, articleIds))
      .orderBy(asc(tags.name)),
    database
      .select({ articleId: favorites.articleId, count: count() })
      .from(favorites)
      .where(inArray(favorites.articleId, articleIds))
      .groupBy(favorites.articleId),
    viewerId === 0
      ? Promise.resolve([])
      : database
          .select({ articleId: favorites.articleId })
          .from(favorites)
          .where(and(inArray(favorites.articleId, articleIds), eq(favorites.userId, viewerId))),
    viewerId === 0
      ? Promise.resolve([])
      : database
          .select({ followedId: follows.followedId })
          .from(follows)
          .where(and(eq(follows.followerId, viewerId), inArray(follows.followedId, authorIds))),
  ]);
  const articleTagList = new Map<number, string[]>();
  for (const tag of tagRows) {
    const list = articleTagList.get(tag.articleId) ?? [];
    list.push(tag.name);
    articleTagList.set(tag.articleId, list);
  }
  const counts = new Map(favoriteCounts.map(({ articleId, count: total }) => [articleId, total]));
  const favoritedIds = new Set(viewerFavorites.map(({ articleId }) => articleId));
  const followedIds = new Set(followedAuthors.map(({ followedId }) => followedId));

  return rows.map((row) =>
    formatArticle({
      slug: row.slug,
      title: row.title,
      description: row.description,
      body: row.body,
      tagList: articleTagList.get(row.id) ?? [],
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      favorited: favoritedIds.has(row.id),
      favoritesCount: counts.get(row.id) ?? 0,
      authorUsername: row.authorUsername,
      authorBio: row.authorBio,
      authorImage: row.authorImage,
      authorFollowing: followedIds.has(row.authorId),
    })
  );
}

async function getArticle(
  database: ArticleDatabase,
  slug: string,
  viewerId: number
) {
  const [article] = await selectArticles(database)
    .where(eq(articles.slug, slug))
    .limit(1);
  if (!article) {
    return undefined;
  }
  const [formatted] = await formatArticles(database, [article], viewerId);
  return formatted;
}

function sendPaginationError(res: Response): void {
  res.status(422).json({
    errors: { body: ['Limit must be 1-100 and offset must be 0-1000000.'] },
  });
}

router.get(
  '/articles/feed',
  requireAuth,
  asyncHandler(async (req, res) => {
    const limit = pagination(req.query.limit, 20, 100);
    const offset = pagination(req.query.offset, 0, 1_000_000);
    if (limit === undefined || limit < 1 || offset === undefined) {
      sendPaginationError(res);
      return;
    }

    const database = await getDatabase();
    const viewerId = res.locals.authUser?.id ?? 0;
    const feedFilter = exists(
      database
        .select({ followedId: follows.followedId })
        .from(follows)
        .where(
          and(
            eq(follows.followerId, viewerId),
            eq(follows.followedId, articles.authorId)
          )
        )
    );
    const rows = await selectArticles(database)
      .where(feedFilter)
      .orderBy(desc(articles.createdAt), desc(articles.id))
      .limit(limit)
      .offset(offset);
    const [countRow] = await database
      .select({ count: count() })
      .from(articles)
      .where(feedFilter);
    res.json({
      articles: await formatArticles(database, rows, viewerId),
      articlesCount: countRow?.count ?? 0,
    });
  })
);

router.get(
  '/articles',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const limit = pagination(req.query.limit, 20, 100);
    const offset = pagination(req.query.offset, 0, 1_000_000);
    if (limit === undefined || limit < 1 || offset === undefined) {
      sendPaginationError(res);
      return;
    }

    const tag = queryValue(req.query.tag);
    const author = queryValue(req.query.author);
    const favorited = queryValue(req.query.favorited);
    const database = await getDatabase();
    const conditions = [];
    if (tag) {
      conditions.push(
        exists(
          database
            .select({ articleId: articleTags.articleId })
            .from(articleTags)
            .innerJoin(tags, eq(tags.id, articleTags.tagId))
            .where(and(eq(articleTags.articleId, articles.id), eq(tags.name, tag)))
        )
      );
    }
    if (author) {
      conditions.push(eq(users.username, author));
    }
    if (favorited) {
      conditions.push(
        exists(
          database
            .select({ articleId: favorites.articleId })
            .from(favorites)
            .innerJoin(users, eq(users.id, favorites.userId))
            .where(and(eq(favorites.articleId, articles.id), eq(users.username, favorited)))
        )
      );
    }
    const where = conditions.length ? and(...conditions) : undefined;
    const rows = await selectArticles(database)
      .where(where)
      .orderBy(desc(articles.createdAt), desc(articles.id))
      .limit(limit)
      .offset(offset);
    const countQuery = database.select({ count: count() }).from(articles).innerJoin(
      users,
      eq(users.id, articles.authorId)
    );
    const [countRow] = where
      ? await countQuery.where(where)
      : await countQuery;
    res.json({
      articles: await formatArticles(database, rows, res.locals.authUser?.id ?? 0),
      articlesCount: countRow?.count ?? 0,
    });
  })
);

router.get(
  '/articles/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const database = await getDatabase();
    const article = await getArticle(database, req.params.slug, res.locals.authUser?.id ?? 0);
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    res.json({ article });
  })
);

router.post(
  '/articles',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.article);
    const title = typeof input?.title === 'string' ? input.title.trim() : '';
    const description = typeof input?.description === 'string' ? input.description.trim() : '';
    const body = typeof input?.body === 'string' ? input.body : '';
    const tagList = validTags(input?.tagList);
    if (!input || !title || !description || !body || tagList === undefined) {
      res.status(422).json({ errors: { body: ['Provide a title, description, body, and valid tag list.'] } });
      return;
    }

    const database = await getDatabase();
    const createdArticle = await database.transaction(async (transaction) => {
      const slugBase = slugify(title);
      for (let suffix = 0; suffix < 100; suffix++) {
        const slug = suffix === 0 ? slugBase : `${slugBase}-${suffix + 1}`;
        const [created] = await transaction
          .insert(articles)
          .values({
            slug,
            title,
            description,
            body,
            authorId: res.locals.authUser?.id as number,
          })
          .onConflictDoNothing({ target: articles.slug })
          .returning({ id: articles.id });
        if (!created) {
          continue;
        }
        await replaceTags(transaction, created.id, tagList);
        return { id: created.id, slug };
      }
      throw new Error('Unable to allocate a unique article slug.');
    });
    const article = await getArticle(
      database,
      createdArticle.slug,
      res.locals.authUser?.id ?? 0
    );
    if (!article) {
      throw new Error('Created article was not found.');
    }
    res.status(201).json({ article });
  })
);

async function replaceTags(
  transaction: DatabaseTransaction,
  articleId: number,
  tagNames: string[]
): Promise<void> {
  await transaction.delete(articleTags).where(eq(articleTags.articleId, articleId));
  for (const name of tagNames) {
    const [inserted] = await transaction
      .insert(tags)
      .values({ name })
      .onConflictDoNothing({ target: tags.name })
      .returning({ id: tags.id });
    const [tag] = inserted
      ? [inserted]
      : await transaction
          .select({ id: tags.id })
          .from(tags)
          .where(eq(tags.name, name))
          .limit(1);
    await transaction
      .insert(articleTags)
      .values({ articleId, tagId: tag.id })
      .onConflictDoNothing();
  }
}

router.put(
  '/articles/:slug',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.article);
    if (!input) {
      res.status(422).json({ errors: { body: ['Provide an article object to update.'] } });
      return;
    }
    const updates: Partial<typeof articles.$inferInsert> = {};
    const hasTitle = Object.prototype.hasOwnProperty.call(input, 'title');
    let newTitle = '';
    if (hasTitle) {
      if (typeof input.title !== 'string' || !input.title.trim()) {
        res.status(422).json({ errors: { body: ['Title cannot be empty.'] } });
        return;
      }
      newTitle = input.title.trim();
      updates.title = newTitle;
    }
    for (const field of ['description', 'body'] as const) {
      if (Object.prototype.hasOwnProperty.call(input, field)) {
        if (typeof input[field] !== 'string' || !input[field].trim()) {
          res.status(422).json({ errors: { body: [`${field} cannot be empty.`] } });
          return;
        }
        updates[field] = input[field] as string;
      }
    }
    const hasTagList = Object.prototype.hasOwnProperty.call(input, 'tagList');
    const tagList = hasTagList ? validTags(input.tagList) : undefined;
    if (hasTagList && tagList === undefined) {
      res.status(422).json({ errors: { body: ['Tag list is invalid.'] } });
      return;
    }
    if (Object.keys(updates).length === 0 && tagList === undefined) {
      res.status(422).json({ errors: { body: ['Provide at least one supported field to update.'] } });
      return;
    }

    const database = await getDatabase();
    const outcome = await database.transaction(async (transaction) => {
      const [current] = await transaction
        .select({ id: articles.id, authorId: articles.authorId })
        .from(articles)
        .where(eq(articles.slug, req.params.slug))
        .limit(1)
        .for('update');
      if (!current) {
        return { kind: 'missing' as const };
      }
      if (current.authorId !== res.locals.authUser?.id) {
        return { kind: 'forbidden' as const };
      }

      if (hasTitle) {
        const slugBase = slugify(newTitle);
        let uniqueSlug: string | undefined;
        for (let suffix = 0; suffix < 100; suffix++) {
          const candidate = suffix === 0 ? slugBase : `${slugBase}-${suffix + 1}`;
          const [conflict] = await transaction
            .select({ id: articles.id })
            .from(articles)
            .where(and(eq(articles.slug, candidate), ne(articles.id, current.id)))
            .limit(1);
          if (!conflict) {
            uniqueSlug = candidate;
            break;
          }
        }
        if (!uniqueSlug) {
          throw new Error('Unable to allocate a unique article slug.');
        }
        updates.slug = uniqueSlug;
      }
      if (Object.keys(updates).length > 0) {
        await transaction
          .update(articles)
          .set({ ...updates, updatedAt: new Date() })
          .where(eq(articles.id, current.id));
      }
      if (tagList !== undefined) {
        await replaceTags(transaction, current.id, tagList);
      }
      return { kind: 'updated' as const, id: current.id };
    });
    if (outcome.kind === 'missing') {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    if (outcome.kind === 'forbidden') {
      res.status(403).json({ errors: { body: ['You cannot update this article.'] } });
      return;
    }
    const article = await getArticle(database, req.params.slug, res.locals.authUser?.id ?? 0);
    const updatedArticle =
      article ?? await getArticleById(database, outcome.id, res.locals.authUser?.id ?? 0);
    if (!updatedArticle) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    res.json({ article: updatedArticle });
  })
);

async function getArticleById(database: Database, articleId: number, viewerId: number) {
  const [article] = await selectArticles(database).where(eq(articles.id, articleId)).limit(1);
  if (!article) {
    return undefined;
  }
  const [formatted] = await formatArticles(database, [article], viewerId);
  return formatted;
}

router.delete(
  '/articles/:slug',
  requireAuth,
  asyncHandler(async (req, res) => {
    const database = await getDatabase();
    const [article] = await database
      .select({ id: articles.id, authorId: articles.authorId })
      .from(articles)
      .where(eq(articles.slug, req.params.slug))
      .limit(1);
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    if (article.authorId !== res.locals.authUser?.id) {
      res.status(403).json({ errors: { body: ['You cannot delete this article.'] } });
      return;
    }
    await database.delete(articles).where(eq(articles.id, article.id));
    res.sendStatus(204);
  })
);

router.post(
  '/articles/:slug/favorite',
  requireAuth,
  asyncHandler(async (req, res) => {
    const database = await getDatabase();
    const [article] = await database
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.slug, req.params.slug))
      .limit(1);
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    await database
      .insert(favorites)
      .values({ articleId: article.id, userId: res.locals.authUser?.id as number })
      .onConflictDoNothing();
    const updated = await getArticle(database, req.params.slug, res.locals.authUser?.id ?? 0);
    res.json({ article: updated });
  })
);

router.delete(
  '/articles/:slug/favorite',
  requireAuth,
  asyncHandler(async (req, res) => {
    const database = await getDatabase();
    const [article] = await database
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.slug, req.params.slug))
      .limit(1);
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    await database
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, res.locals.authUser?.id as number),
          eq(favorites.articleId, article.id)
        )
      );
    const updated = await getArticle(database, req.params.slug, res.locals.authUser?.id ?? 0);
    res.json({ article: updated });
  })
);

router.use(realWorldErrorHandler);

export default router;
