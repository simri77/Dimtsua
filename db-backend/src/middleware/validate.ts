// Keep in sync with backend/src/middleware/validate.ts
import type { NextFunction, Request, Response } from "express";
import sanitize from "mongo-sanitize";
import type { ZodSchema } from "zod";
import { sendError } from "../utils/response.js";

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

/**
 * Recursively strips MongoDB operator keys ($ / .) from incoming objects.
 */
export function sanitizeInputs(req: Request, _res: Response, next: NextFunction): void {
  if (req.body && typeof req.body === "object") {
    req.body = sanitize(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = sanitize(req.query);
  }
  if (req.params && typeof req.params === "object") {
    req.params = sanitize(req.params);
  }
  next();
}

/**
 * Validates request body, query, and/or params with Zod schemas.
 */
export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        const result = schemas.body.safeParse(req.body);
        if (!result.success) {
          sendError(
            res,
            400,
            "VALIDATION_ERROR",
            "Invalid request body",
            result.error.flatten().fieldErrors
          );
          return;
        }
        req.body = result.data;
      }

      if (schemas.query) {
        const result = schemas.query.safeParse(req.query);
        if (!result.success) {
          sendError(
            res,
            400,
            "VALIDATION_ERROR",
            "Invalid query parameters",
            result.error.flatten().fieldErrors
          );
          return;
        }
        req.query = result.data;
      }

      if (schemas.params) {
        const result = schemas.params.safeParse(req.params);
        if (!result.success) {
          sendError(
            res,
            400,
            "VALIDATION_ERROR",
            "Invalid route parameters",
            result.error.flatten().fieldErrors
          );
          return;
        }
        req.params = result.data;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
