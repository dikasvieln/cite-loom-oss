import express from 'express';
import { ProductsService } from '@org/api/products';
import {
  ApiResponse,
  Product,
  ProductFilter,
  PaginatedResponse,
} from '@org/models';
import { and, eq } from 'drizzle-orm';
import { getDatabase } from '@org/api/realworld/shared/database';
import { productFavorites } from '@org/api/realworld/shared/schema';
import { enqueueProductFavorite } from '@org/api/products';
import { requireProductAuth } from './auth.middleware';
import type { NextFunction, Request, Response } from 'express';

function asyncRoute(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    void handler(req, res, next).catch(next);
  };
}

const router = express.Router();
const productsService = new ProductsService();

router.get(
  '/products/favorites',
  requireProductAuth,
  asyncRoute(async (_req, res) => {
    const principal = res.locals.principal;
    if (!principal) {
      res.status(401).json({ success: false, error: 'Authentication required' });
      return;
    }
    const database = await getDatabase();
    const favorites = await database
      .select({ productId: productFavorites.productId })
      .from(productFavorites)
      .where(eq(productFavorites.userId, Number(principal.id)));
    res.json({
      success: true,
      data: favorites.map(({ productId }) => productId),
    });
  })
);

router.get('/products', (req, res) => {
  try {
    const filter: ProductFilter = {};

    if (req.query.category) {
      filter.category = req.query.category as string;
    }
    if (req.query.minPrice) {
      filter.minPrice = Number(req.query.minPrice);
    }
    if (req.query.maxPrice) {
      filter.maxPrice = Number(req.query.maxPrice);
    }
    if (req.query.inStock !== undefined) {
      filter.inStock = req.query.inStock === 'true';
    }
    if (req.query.searchTerm) {
      filter.searchTerm = req.query.searchTerm as string;
    }

    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 12;

    const result = productsService.getAllProducts(filter, page, pageSize);
    const response: ApiResponse<PaginatedResponse<Product>> = {
      data: result,
      success: true,
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      data: null,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
    res.status(500).json(response);
  }
});

router.get('/products/:id', (req, res) => {
  try {
    const product = productsService.getProductById(req.params.id);

    if (!product) {
      const response: ApiResponse<null> = {
        data: null,
        success: false,
        error: 'Product not found',
      };
      return res.status(404).json(response);
    }

    const response: ApiResponse<Product> = {
      data: product,
      success: true,
    };

    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      data: null,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
    res.status(500).json(response);
  }
});

router.get('/products-metadata/categories', (_req, res) => {
  try {
    const categories = productsService.getCategories();
    const response: ApiResponse<string[]> = {
      data: categories,
      success: true,
    };
    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      data: null,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
    res.status(500).json(response);
  }
});

router.get('/products-metadata/price-range', (_req, res) => {
  try {
    const priceRange = productsService.getPriceRange();
    const response: ApiResponse<{ min: number; max: number }> = {
      data: priceRange,
      success: true,
    };
    res.json(response);
  } catch (error) {
    const response: ApiResponse<null> = {
      data: null,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
    res.status(500).json(response);
  }
});

router.post(
  '/products/:id/favorite',
  requireProductAuth,
  asyncRoute(async (req, res) => {
    const product = productsService.getProductById(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }

    const principal = res.locals.principal;
    if (!principal) {
      res.status(401).json({ success: false, error: 'Authentication required' });
      return;
    }
    const database = await getDatabase();
    await database
      .insert(productFavorites)
      .values({ productId: product.id, userId: Number(principal.id) })
      .onConflictDoNothing();
    await enqueueProductFavorite({
      productId: product.id,
      userId: principal.id,
      favorited: true,
    });
    res.json({
      success: true,
      data: { productId: product.id, favorited: true },
    });
  })
);

router.delete(
  '/products/:id/favorite',
  requireProductAuth,
  asyncRoute(async (req, res) => {
    const product = productsService.getProductById(req.params.id);
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }

    const principal = res.locals.principal;
    if (!principal) {
      res.status(401).json({ success: false, error: 'Authentication required' });
      return;
    }
    const database = await getDatabase();
    await database
      .delete(productFavorites)
      .where(
        and(
          eq(productFavorites.productId, product.id),
          eq(productFavorites.userId, Number(principal.id))
        )
      );
    await enqueueProductFavorite({
      productId: product.id,
      userId: principal.id,
      favorited: false,
    });
    res.json({
      success: true,
      data: { productId: product.id, favorited: false },
    });
  })
);

export default router;
