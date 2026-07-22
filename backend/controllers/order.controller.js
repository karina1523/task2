import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { notifyAdmins, notifyUserByTelegramId } from '../services/telegram.service.js';

// @route POST /api/orders
export const createOrder = asyncHandler(async (req, res) => {
  const { items, address, notes } = req.body;

  const productIds = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds } });

  if (products.length !== productIds.length) {
    throw new ApiError(400, 'One or more products were not found');
  }

  let totalPrice = 0;
  const orderItems = items.map((item) => {
    const product = products.find((p) => p._id.toString() === item.product);
    if (product.stock < item.quantity) {
      throw new ApiError(400, `Insufficient stock for "${product.title}"`);
    }
    totalPrice += product.price * item.quantity;
    return {
      product: product._id,
      title: product.title,
      price: product.price,
      quantity: item.quantity,
    };
  });

  await Promise.all(
    orderItems.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
    )
  );

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    totalPrice,
    address,
    notes,
  });

  notifyAdmins(
    `🛒 New order #${order._id.toString().slice(-6)}\nUser: ${req.user.name} (${req.user.email})\nTotal: $${totalPrice.toFixed(2)}`
  );
  if (req.user.telegramId) {
    notifyUserByTelegramId(
      req.user.telegramId,
      `✅ Your order #${order._id.toString().slice(-6)} has been placed! Total: $${totalPrice.toFixed(2)}`
    );
  }

  res.status(201).json({ success: true, message: 'Order created', data: { order } });
});

// @route GET /api/orders/my
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: { orders } });
});

// @route GET /api/orders  (admin only)
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const [orders, total] = await Promise.all([
    Order.find()
      .populate('user', 'name email')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Order.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: { orders, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
});

// @route PATCH /api/orders/:id/status  (admin only)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'confirmed', 'shipped', 'completed', 'cancelled'];
  if (!allowed.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${allowed.join(', ')}`);
  }

  const order = await Order.findById(req.params.id).populate('user');
  if (!order) throw new ApiError(404, 'Order not found');

  order.status = status;
  await order.save();

  if (order.user?.telegramId) {
    notifyUserByTelegramId(
      order.user.telegramId,
      `📦 Your order #${order._id.toString().slice(-6)} status changed to: ${status}`
    );
  }

  res.status(200).json({ success: true, message: 'Order status updated', data: { order } });
});
