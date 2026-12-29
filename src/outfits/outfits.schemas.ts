import { z } from 'zod';
import type { ErrorCode } from '../common/exceptions/error-codes.js';
import { isDate } from '../common/utils/korean-time.js';
import { CATEGORIES } from './domain/category.js';

export const categorySchema = z.enum(CATEGORIES, {
  error: 'INVALID_CATEGORY' satisfies ErrorCode,
});

/** YYYY-MM */
export const monthSchema = z.string().refine((value) => isDate(`${value}-01`));

/** today 또는 YYYY-MM-DD */
export const recommendationDateSchema = z
  .string()
  .refine((value) => value === 'today' || isDate(value));
