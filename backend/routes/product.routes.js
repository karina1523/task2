import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller.js';
import { productValidator } from '../validators/product.validator.js';
import { validate } from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin only
router.post('/', protect, authorize('admin'), productValidator, validate, createProduct);
router.put('/:id', protect, authorize('admin'), productValidator, validate, updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

export default router;
