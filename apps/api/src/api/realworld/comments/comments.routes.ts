import { Router } from 'express';
import { notImplemented } from '../shared/not-implemented';

const router = Router();

router.use('/articles/:slug/comments', notImplemented);

export default router;
