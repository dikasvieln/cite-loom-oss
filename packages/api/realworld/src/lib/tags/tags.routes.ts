import { asc, eq } from 'drizzle-orm';
import { Router } from 'express';
import { getDatabase } from '../shared/database';
import { articleTags, tags as tagTable } from '../shared/schema';
import { asyncHandler, realWorldErrorHandler } from '../shared/route-helpers';

const router = Router();

router.get(
  '/tags',
  asyncHandler(async (_req, res) => {
    const database = await getDatabase();
    const tags = await database
      .selectDistinct({ name: tagTable.name })
      .from(tagTable)
      .innerJoin(articleTags, eq(articleTags.tagId, tagTable.id))
      .orderBy(asc(tagTable.name));
    res.json({ tags: tags.map(({ name }) => name) });
  })
);

router.use(realWorldErrorHandler);

export default router;
