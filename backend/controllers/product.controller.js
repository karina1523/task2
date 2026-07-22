import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';

// @route GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const { category, search } = req.query;

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (search) filter.title = { $regex: search, $options: 'i' };

  const [products, total] = await Promise.all([
    Product.find(filter).skip((page - 1) * limit).limit(limit).sort({ createdAt: -1 }),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: { products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
});

// @route GET /api/products/:id
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.status(200).json({ success: true, data: { product } });
});

// @route POST /api/products  (admin only)
export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, message: 'Product created', data: { product } });
});

// @route PUT /api/products/:id  (admin only)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new ApiError(404, 'Product not found');
  res.status(200).json({ success: true, message: 'Product updated', data: { product } });
});

// @route DELETE /api/products/:id  (admin only)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.status(200).json({ success: true, message: 'Product deleted' });
});
