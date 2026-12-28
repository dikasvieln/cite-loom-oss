import { and, eq, inArray } from 'drizzle-orm';
import { Router } from 'express';
import { optionalAuth, requireAuth } from '../shared/auth.middleware';
import { getDatabase } from '../shared/database';
import { comments, follows, profiles, users, articles } from '../shared/schema';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function formatComment(
  comment: {
    id: number;
    body: string;
    createdAt: Date;
    updatedAt: Date;
    username: string;
    bio: string | null;
    image: string | null;
    following: boolean;
  }
) {
  return {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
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

    const rows = await database
      .select({
        id: comments.id,
        body: comments.body,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        authorId: users.id,
        username: users.username,
        bio: profiles.bio,
        image: profiles.image,
      })
      .from(comments)
      .innerJoin(users, eq(users.id, comments.authorId))
      .leftJoin(profiles, eq(profiles.userId, users.id))
      .where(eq(comments.articleId, article.id))
      .orderBy(comments.createdAt, comments.id);
    const viewerId = res.locals.authUser?.id ?? 0;
    const followedIds =
      viewerId === 0 || rows.length === 0
        ? []
        : await database
            .select({ id: follows.followedId })
            .from(follows)
            .where(
              and(
                eq(follows.followerId, viewerId),
                inArray(follows.followedId, [...new Set(rows.map(({ authorId }) => authorId))])
              )
            );
    const followed = new Set(followedIds.map(({ id }) => id));
    res.json({
      comments: rows.map((row) =>
        formatComment({ ...row, following: followed.has(row.authorId) })
      ),
    });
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

    const [created] = await database
      .insert(comments)
      .values({ body, articleId: article.id, authorId: res.locals.authUser?.id as number })
      .returning();
    const [author] = await database
      .select({
        username: users.username,
        bio: profiles.bio,
        image: profiles.image,
      })
      .from(users)
      .leftJoin(profiles, eq(profiles.userId, users.id))
      .where(eq(users.id, created.authorId))
      .limit(1);
    if (!author) {
      throw new Error('Comment author was not found after creation.');
    }
    res.status(201).json({
      comment: formatComment({ ...created, ...author, following: false }),
    });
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

    const database = await getDatabase();
    const [comment] = await database
      .select({ id: comments.id, authorId: comments.authorId })
      .from(comments)
      .innerJoin(articles, eq(articles.id, comments.articleId))
      .where(and(eq(articles.slug, req.params.slug), eq(comments.id, commentId)))
      .limit(1);
    if (!comment) {
      res.status(404).json({ errors: { body: ['Comment not found.'] } });
      return;
    }
    if (comment.authorId !== res.locals.authUser?.id) {
      res.status(403).json({ errors: { body: ['You cannot delete this comment.'] } });
      return;
    }

    await database.delete(comments).where(eq(comments.id, commentId));
    res.sendStatus(204);
  })
);

router.use(realWorldErrorHandler);

export default router;
