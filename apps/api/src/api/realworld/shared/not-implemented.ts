import type { RequestHandler } from 'express';

export const notImplemented: RequestHandler = (_req, res) => {
  res.status(501).json({
    errors: {
      body: ['This Conduit API endpoint is not implemented yet.'],
    },
  });
};
