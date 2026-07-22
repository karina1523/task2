import { body } from 'express-validator';

export const productValidator = [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Title must be 2-120 characters'),
  body('description').trim().isLength({ min: 5, max: 2000 }).withMessage('Description must be at least 5 characters'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('category').optional().trim(),
];
