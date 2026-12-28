import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from 'express';
import type { ParamsDictionary } from 'express-serve-static-core';
import type { ParsedQs } from 'qs';
import type { AuthLocals } from './auth';

type RouteHandler = RequestHandler<
  ParamsDictionary,
  unknown,
  unknown,
  ParsedQs,
  AuthLocals
>;

type AsyncHandler = (
  req: Request<ParamsDictionary, unknown, unknown, ParsedQs, AuthLocals>,
  res: Response<unknown, AuthLocals>,
  next: NextFunction
) => Promise<void>;

export function asyncHandler(handler: AsyncHandler): RouteHandler {
  return (req, res, next) => {
    void handler(req, res, next).catch(next);
  };
}

export const realWorldErrorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  console.error('RealWorld API request failed:', error);
  res.status(500).json({ errors: { body: ['Internal server error.'] } });
};

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ errors: { body: ['Not found.'] } });
  return;
}
