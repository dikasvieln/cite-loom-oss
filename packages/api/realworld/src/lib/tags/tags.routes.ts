import { Router } from 'express';
import { query } from '../shared/database';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

router.get(
  '/tags',
  asyncHandler(async (_req, res) => {
    const tags = await query<{ name: string } & Record<string, unknown>>(
      `SELECT DISTINCT tag.name
       FROM "tag" AS tag
       JOIN "article_tag" AS article_tag ON article_tag.tag_id = tag.id
       ORDER BY tag.name`
    );
    res.json({ tags: tags.map(({ name }) => name) });
  })
);

router.use(realWorldErrorHandler);

export default router;
