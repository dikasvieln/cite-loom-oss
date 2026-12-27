import { Router } from 'express';
import productsRouter from './products.routes';
import { realWorldRouter } from '@org/api/realworld';

const router = Router();

router.use(productsRouter);
router.use(realWorldRouter);

export default router;
