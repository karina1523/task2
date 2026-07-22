import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

// @route PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(404, 'User not found');

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();

  res.status(200).json({ success: true, message: 'Profile updated', data: { user: user.toSafeObject() } });
});

// @route GET /api/users  (admin only)
export const getAllUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const [users, total] = await Promise.all([
    User.find().skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }),
    User.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users: users.map((u) => u.toSafeObject()),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    },
  });
});

// @route PATCH /api/users/:id/role  (admin only)
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    throw new ApiError(400, 'Role must be either "user" or "admin"');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  user.role = role;
  await user.save();

  res.status(200).json({ success: true, message: 'Role updated', data: { user: user.toSafeObject() } });
});

// @route PATCH /api/users/:id/status  (admin only)
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({ success: true, message: 'Status updated', data: { user: user.toSafeObject() } });
});

// @route DELETE /api/users/:id  (admin only)
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  res.status(200).json({ success: true, message: 'User deleted' });
});
