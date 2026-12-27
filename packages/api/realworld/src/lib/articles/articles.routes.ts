import { Router, type Response } from 'express';
import type { PoolClient, QueryResultRow } from 'pg';
import { optionalAuth, requireAuth } from '../shared/auth.middleware';
import { query, withTransaction } from '../shared/database';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

interface ArticleRow extends QueryResultRow {
  id: number;
  slug: string;
  title: string;
  description: string;
  body: string;
  createdAt: string;
  updatedAt: string;
  tagList: string[];
  favorited: boolean;
  favoritesCount: number;
  authorUsername: string;
  authorBio: string | null;
  authorImage: string | null;
  authorFollowing: boolean;
  total?: number;
}

const articleSelect = `
  SELECT article.id, article.slug, article.title, article.description, article.body,
         article.created_at AS "createdAt", article.updated_at AS "updatedAt",
         ARRAY(
           SELECT tag.name FROM "article_tag" AS article_tag
           JOIN "tag" AS tag ON tag.id = article_tag.tag_id
           WHERE article_tag.article_id = article.id ORDER BY tag.name
         ) AS "tagList",
         EXISTS (
           SELECT 1 FROM "favorite" AS favorite
           WHERE favorite.article_id = article.id AND favorite.user_id = $1
         ) AS favorited,
         (SELECT COUNT(*)::int FROM "favorite" WHERE article_id = article.id) AS "favoritesCount",
         account.username AS "authorUsername", profile.bio AS "authorBio",
         profile.image AS "authorImage",
         EXISTS (
           SELECT 1 FROM "follow"
           WHERE follower_id = $1 AND followed_id = account.id
         ) AS "authorFollowing"
  FROM "article" AS article
  JOIN "user" AS account ON account.id = article.author_id
  LEFT JOIN "profile" AS profile ON profile.user_id = account.id`;

function formatArticle(article: ArticleRow) {
  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    body: article.body,
    tagList: article.tagList,
    createdAt: article.createdAt,
    updatedAt: article.updatedAt,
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

async function replaceTags(client: PoolClient, articleId: number, tags: string[]): Promise<void> {
  await client.query('DELETE FROM "article_tag" WHERE article_id = $1', [articleId]);
  for (const name of tags) {
    const result = await client.query<{ id: number }>(
      `INSERT INTO "tag" (name) VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [name]
    );
    const tagId = result.rows[0]?.id;
    if (tagId === undefined) {
      throw new Error('Tag insert did not return an id.');
    }
    await client.query(
      'INSERT INTO "article_tag" (article_id, tag_id) VALUES ($1, $2)',
      [articleId, tagId]
    );
  }
}

async function getArticle(slug: string, viewerId: number): Promise<ArticleRow | undefined> {
  const [article] = await query<ArticleRow>(
    `${articleSelect} WHERE article.slug = $2`,
    [viewerId, slug]
  );
  return article;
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

    const rows = await query<ArticleRow>(
      `${articleSelect}
       WHERE EXISTS (
         SELECT 1 FROM "follow"
         WHERE follower_id = $1 AND followed_id = article.author_id
       )
       ORDER BY article.created_at DESC, article.id DESC
       LIMIT $2 OFFSET $3`,
      [res.locals.authUser?.id, limit, offset]
    );
    const [countRow] = await query<{ count: string } & QueryResultRow>(
      `SELECT COUNT(*)::text AS count
       FROM "article" AS article
       WHERE EXISTS (
         SELECT 1 FROM "follow"
         WHERE follower_id = $1 AND followed_id = article.author_id
       )`,
      [res.locals.authUser?.id]
    );
    res.json({
      articles: rows.map(formatArticle),
      articlesCount: Number(countRow?.count ?? 0),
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
    const rows = await query<ArticleRow>(
      `${articleSelect}
       WHERE ($2::text IS NULL OR EXISTS (
         SELECT 1 FROM "article_tag" AS filter_article_tag
         JOIN "tag" AS filter_tag ON filter_tag.id = filter_article_tag.tag_id
         WHERE filter_article_tag.article_id = article.id AND filter_tag.name = $2
       ))
       AND ($3::text IS NULL OR account.username = $3)
       AND ($4::text IS NULL OR EXISTS (
         SELECT 1 FROM "favorite" AS filter_favorite
         JOIN "user" AS favorite_user ON favorite_user.id = filter_favorite.user_id
         WHERE filter_favorite.article_id = article.id AND favorite_user.username = $4
       ))
       ORDER BY article.created_at DESC, article.id DESC
       LIMIT $5 OFFSET $6`,
      [res.locals.authUser?.id ?? 0, tag ?? null, author ?? null, favorited ?? null, limit, offset]
    );
    const [countRow] = await query<{ count: string } & QueryResultRow>(
      `SELECT COUNT(*)::text AS count
       FROM "article" AS article
       JOIN "user" AS account ON account.id = article.author_id
       WHERE ($1::text IS NULL OR EXISTS (
         SELECT 1 FROM "article_tag" AS article_tag
         JOIN "tag" AS tag ON tag.id = article_tag.tag_id
         WHERE article_tag.article_id = article.id AND tag.name = $1
       ))
       AND ($2::text IS NULL OR account.username = $2)
       AND ($3::text IS NULL OR EXISTS (
         SELECT 1 FROM "favorite" AS favorite
         JOIN "user" AS favorite_user ON favorite_user.id = favorite.user_id
         WHERE favorite.article_id = article.id AND favorite_user.username = $3
       ))`,
      [tag ?? null, author ?? null, favorited ?? null]
    );
    res.json({
      articles: rows.map(formatArticle),
      articlesCount: Number(countRow?.count ?? 0),
    });
  })
);

router.get(
  '/articles/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const article = await getArticle(req.params.slug, res.locals.authUser?.id ?? 0);
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    res.json({ article: formatArticle(article) });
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
    const tags = validTags(input?.tagList);
    if (!input || !title || !description || !body || tags === undefined) {
      res.status(422).json({ errors: { body: ['Provide a title, description, body, and valid tag list.'] } });
      return;
    }

    const article = await withTransaction(async (client) => {
      const slugBase = slugify(title);
      for (let suffix = 0; suffix < 100; suffix++) {
        const slug = suffix === 0 ? slugBase : `${slugBase}-${suffix + 1}`;
        const result = await client.query<{ id: number }>(
          `INSERT INTO "article" (slug, title, description, body, author_id)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (slug) DO NOTHING
           RETURNING id`,
          [slug, title, description, body, res.locals.authUser?.id]
        );
        const articleId = result.rows[0]?.id;
        if (articleId === undefined) {
          continue;
        }
        await replaceTags(client, articleId, tags);
        const created = await client.query<ArticleRow>(
          `${articleSelect} WHERE article.id = $2`,
          [res.locals.authUser?.id, articleId]
        );
        return created.rows[0];
      }
      throw new Error('Unable to allocate a unique article slug.');
    });

    res.status(201).json({ article: formatArticle(article) });
  })
);

router.put(
  '/articles/:slug',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.article);
    if (!input) {
      res.status(422).json({ errors: { body: ['Provide an article object to update.'] } });
      return;
    }
    const assignments: string[] = [];
    const values: unknown[] = [];
    const hasTitle = Object.prototype.hasOwnProperty.call(input, 'title');
    const newTitle = typeof input.title === 'string' ? input.title.trim() : '';
    const add = (column: string, value: string) => {
      values.push(value);
      assignments.push(`${column} = $${values.length}`);
    };
    if (Object.prototype.hasOwnProperty.call(input, 'title')) {
      if (typeof input.title !== 'string' || !input.title.trim()) {
        res.status(422).json({ errors: { body: ['Title cannot be empty.'] } });
        return;
      }
      add('title', input.title.trim());
    }
    for (const field of ['description', 'body'] as const) {
      if (Object.prototype.hasOwnProperty.call(input, field)) {
        if (typeof input[field] !== 'string' || !input[field].trim()) {
          res.status(422).json({ errors: { body: [`${field} cannot be empty.`] } });
          return;
        }
        add(field, input[field]);
      }
    }
    const hasTagList = Object.prototype.hasOwnProperty.call(input, 'tagList');
    const tags = hasTagList ? validTags(input.tagList) : undefined;
    if (hasTagList && tags === undefined) {
      res.status(422).json({ errors: { body: ['Tag list is invalid.'] } });
      return;
    }
    if (assignments.length === 0 && tags === undefined) {
      res.status(422).json({ errors: { body: ['Provide at least one supported field to update.'] } });
      return;
    }

    const outcome = await withTransaction(async (client) => {
      const existing = await client.query<{ id: number; author_id: number; slug: string }>(
        'SELECT id, author_id, slug FROM "article" WHERE slug = $1 FOR UPDATE',
        [req.params.slug]
      );
      const current = existing.rows[0];
      if (!current) {
        return { kind: 'missing' as const };
      }
      if (current.author_id !== res.locals.authUser?.id) {
        return { kind: 'forbidden' as const };
      }
      if (hasTitle) {
        const slugBase = slugify(newTitle);
        let uniqueSlug: string | undefined;
        for (let suffix = 0; suffix < 100; suffix++) {
          const candidate = suffix === 0 ? slugBase : `${slugBase}-${suffix + 1}`;
          const conflict = await client.query(
            'SELECT 1 FROM "article" WHERE slug = $1 AND id <> $2',
            [candidate, current.id]
          );
          if (conflict.rowCount === 0) {
            uniqueSlug = candidate;
            break;
          }
        }
        if (uniqueSlug === undefined) {
          throw new Error('Unable to allocate a unique article slug.');
        }
        add('slug', uniqueSlug);
      }
      if (assignments.length > 0) {
        values.push(current.id);
        const update = await client.query(
          `UPDATE "article" SET ${assignments.join(', ')}, updated_at = NOW()
           WHERE id = $${values.length}`,
          values
        );
        if (update.rowCount === 0) {
          return { kind: 'missing' as const };
        }
      }
      if (tags !== undefined) {
        await replaceTags(client, current.id, tags);
      }
      const updated = await client.query<ArticleRow>(
        `${articleSelect} WHERE article.id = $2`,
        [res.locals.authUser?.id, current.id]
      );
      return updated.rows[0]
        ? { kind: 'updated' as const, article: updated.rows[0] }
        : { kind: 'missing' as const };
    });
    if (outcome.kind === 'missing') {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    if (outcome.kind === 'forbidden') {
      res.status(403).json({ errors: { body: ['You cannot update this article.'] } });
      return;
    }
    res.json({ article: formatArticle(outcome.article) });
  })
);

router.delete(
  '/articles/:slug',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [article] = await query<{ id: number; author_id: number } & QueryResultRow>(
      'SELECT id, author_id FROM "article" WHERE slug = $1',
      [req.params.slug]
    );
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    if (article.author_id !== res.locals.authUser?.id) {
      res.status(403).json({ errors: { body: ['You cannot delete this article.'] } });
      return;
    }
    await query('DELETE FROM "article" WHERE id = $1', [article.id]);
    res.sendStatus(204);
  })
);

router.post(
  '/articles/:slug/favorite',
  requireAuth,
  asyncHandler(async (req, res) => {
    await query(
      `INSERT INTO "favorite" (article_id, user_id)
       SELECT article.id, $1 FROM "article" AS article WHERE article.slug = $2
       ON CONFLICT (article_id, user_id) DO NOTHING`,
      [res.locals.authUser?.id, req.params.slug]
    );
    const article = await getArticle(req.params.slug, res.locals.authUser?.id ?? 0);
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    res.json({ article: formatArticle(article) });
  })
);

router.delete(
  '/articles/:slug/favorite',
  requireAuth,
  asyncHandler(async (req, res) => {
    await query(
      `DELETE FROM "favorite"
       WHERE user_id = $1 AND article_id = (
         SELECT id FROM "article" WHERE slug = $2
       )`,
      [res.locals.authUser?.id, req.params.slug]
    );
    const article = await getArticle(req.params.slug, res.locals.authUser?.id ?? 0);
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }
    res.json({ article: formatArticle(article) });
  })
);

router.use(realWorldErrorHandler);

export default router;
