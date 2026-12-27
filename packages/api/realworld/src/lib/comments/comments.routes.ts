import { Router } from 'express';
import { optionalAuth, requireAuth } from '../shared/auth.middleware';
import { query } from '../shared/database';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

interface CommentRow extends Record<string, unknown> {
  id: number;
  body: string;
  createdAt: string;
  updatedAt: string;
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function formatComment(comment: CommentRow) {
  return {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
    author: {
      username: comment.username,
      bio: comment.bio,
      image: comment.image,
      following: comment.following,
    },
  };
}

router.get(
  '/articles/:slug/comments',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const [article] = await query<{ id: number } & Record<string, unknown>>(
      'SELECT id FROM "article" WHERE slug = $1',
      [req.params.slug]
    );
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }

    const comments = await query<CommentRow>(
      `SELECT comment.id, comment.body, comment.created_at AS "createdAt",
              comment.updated_at AS "updatedAt", account.username,
              profile.bio, profile.image,
              EXISTS (
                SELECT 1 FROM "follow"
                WHERE follower_id = $2 AND followed_id = account.id
              ) AS following
       FROM "comment" AS comment
       JOIN "user" AS account ON account.id = comment.author_id
       LEFT JOIN "profile" AS profile ON profile.user_id = account.id
       WHERE comment.article_id = $1
       ORDER BY comment.created_at, comment.id`,
      [article.id, res.locals.authUser?.id ?? 0]
    );
    res.json({ comments: comments.map(formatComment) });
  })
);

router.post(
  '/articles/:slug/comments',
  requireAuth,
  asyncHandler(async (req, res) => {
    const input = asRecord(asRecord(req.body)?.comment);
    const body = typeof input?.body === 'string' ? input.body.trim() : '';
    if (!body) {
      res.status(422).json({ errors: { body: ['Comment body is required.'] } });
      return;
    }

    const [article] = await query<{ id: number } & Record<string, unknown>>(
      'SELECT id FROM "article" WHERE slug = $1',
      [req.params.slug]
    );
    if (!article) {
      res.status(404).json({ errors: { body: ['Article not found.'] } });
      return;
    }

    const [comment] = await query<CommentRow>(
      `WITH created_comment AS (
         INSERT INTO "comment" (body, article_id, author_id)
         VALUES ($1, $2, $3)
         RETURNING id, body, created_at AS "createdAt", updated_at AS "updatedAt", author_id
       )
       SELECT created_comment.id, created_comment.body, created_comment."createdAt",
              created_comment."updatedAt", account.username, profile.bio, profile.image,
              FALSE AS following
       FROM created_comment
       JOIN "user" AS account ON account.id = created_comment.author_id
       LEFT JOIN "profile" AS profile ON profile.user_id = account.id`,
      [body, article.id, res.locals.authUser?.id]
    );
    res.status(201).json({ comment: formatComment(comment) });
  })
);

router.delete(
  '/articles/:slug/comments/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const commentId = Number(req.params.id);
    if (!Number.isSafeInteger(commentId) || commentId < 1) {
      res.status(404).json({ errors: { body: ['Comment not found.'] } });
      return;
    }

    const [comment] = await query<{ author_id: number } & Record<string, unknown>>(
      `SELECT comment.author_id
       FROM "comment" AS comment
       JOIN "article" AS article ON article.id = comment.article_id
       WHERE article.slug = $1 AND comment.id = $2`,
      [req.params.slug, commentId]
    );
    if (!comment) {
      res.status(404).json({ errors: { body: ['Comment not found.'] } });
      return;
    }
    if (comment.author_id !== res.locals.authUser?.id) {
      res.status(403).json({ errors: { body: ['You cannot delete this comment.'] } });
      return;
    }

    await query('DELETE FROM "comment" WHERE id = $1', [commentId]);
    res.sendStatus(204);
  })
);

router.use(realWorldErrorHandler);

export default router;
