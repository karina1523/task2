import User from '../../models/User.js';
import Product from '../../models/Product.js';
import Order from '../../models/Order.js';
import { adminInlineKeyboard } from '../keyboards/main.keyboard.js';

// Supports multiple administrators via a comma separated list of Telegram IDs in .env
export const isAdmin = (telegramId) => {
  const adminIds = (process.env.ADMIN_TELEGRAM_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return adminIds.includes(String(telegramId));
};

export const handleAdminPanel = async (ctx) => {
  if (!isAdmin(ctx.from.id)) {
    await ctx.reply('⛔ You are not authorized to use this command.');
    return;
  }
  await ctx.reply('🛠 Admin Panel', adminInlineKeyboard);
};

export const handleStats = async (ctx) => {
  if (!isAdmin(ctx.from.id)) {
    if (ctx.callbackQuery) await ctx.answerCbQuery('Not authorized');
    else await ctx.reply('⛔ You are not authorized to use this command.');
    return;
  }

  const [userCount, productCount, orderCount, pendingOrders] = await Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ status: 'pending' }),
  ]);

  const text =
    `📊 *Platform Stats*\n\n` +
    `👥 Users: ${userCount}\n` +
    `📦 Products: ${productCount}\n` +
    `🧾 Orders: ${orderCount}\n` +
    `⏳ Pending orders: ${pendingOrders}`;

  if (ctx.callbackQuery) {
    await ctx.answerCbQuery();
    await ctx.reply(text, { parse_mode: 'Markdown' });
  } else {
    await ctx.reply(text, { parse_mode: 'Markdown' });
  }
};

export const handleUsersList = async (ctx) => {
  if (!isAdmin(ctx.from.id)) {
    if (ctx.callbackQuery) await ctx.answerCbQuery('Not authorized');
    else await ctx.reply('⛔ You are not authorized to use this command.');
    return;
  }

  const users = await User.find().sort({ createdAt: -1 }).limit(15);
  const lines = users.map((u, i) => `${i + 1}. ${u.name} — ${u.email} (${u.role})`).join('\n');

  if (ctx.callbackQuery) await ctx.answerCbQuery();
  await ctx.reply(`👥 *Latest users:*\n\n${lines || 'No users yet.'}`, { parse_mode: 'Markdown' });
};
