import { Router } from 'express';
import articlesRouter from './articles/articles.routes';
import commentsRouter from './comments/comments.routes';
import profilesRouter from './profiles/profiles.routes';
import tagsRouter from './tags/tags.routes';
import usersRouter from './users/users.routes';
import { notFoundHandler } from './shared/route-helpers';

const router = Router();

router.use(commentsRouter);
router.use(usersRouter);
router.use(profilesRouter);
router.use(articlesRouter);
router.use(tagsRouter);
router.use(notFoundHandler);

export default router;
