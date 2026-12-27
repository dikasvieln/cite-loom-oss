import { Router } from 'express';
import { query } from '../shared/database';
import { notImplemented } from '../shared/not-implemented';

const router = Router();

router.use('/articles', notImplemented);

export default router;
