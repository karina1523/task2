import { Router } from 'express';
import {
  updateProfile,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  deleteUser,
} from '../controllers/user.controller.js';
import { updateProfileValidator } from '../validators/auth.validator.js';
import { validate } from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';

const router = Router();

router.put('/profile', protect, updateProfileValidator, validate, updateProfile);

// Admin only
router.get('/', protect, authorize('admin'), getAllUsers);
router.patch('/:id/role', protect, authorize('admin'), updateUserRole);
router.patch('/:id/status', protect, authorize('admin'), toggleUserStatus);
router.delete('/:id', protect, authorize('admin'), deleteUser);

export default router;
