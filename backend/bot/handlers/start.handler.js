import User from '../../models/User.js';
import Product from '../../models/Product.js';
import { mainReplyKeyboard, productsInlineKeyboard } from '../keyboards/main.keyboard.js';
import { notifyAdmins } from '../../services/telegram.service.js';

export const handleStart = async (ctx) => {
  const telegramId = String(ctx.from.id);
  const existing = await User.findOne({ telegramId });

  if (!existing) {
    await ctx.reply(
      '👋 Welcome! Your Telegram is not linked to a website account yet.\n\n' +
        'To link it: register on the website, then paste this ID into your profile page:\n' +
        `\`${telegramId}\``,
      { parse_mode: 'Markdown' }
    );
    notifyAdmins(`👤 New Telegram user started the bot: ${ctx.from.first_name} (@${ctx.from.username || 'no_username'})`);
  } else {
    await ctx.reply(`👋 Welcome back, ${existing.name}!`, mainReplyKeyboard);
  }
};

export const handleHelp = async (ctx) => {
  await ctx.reply(
    'Available commands:\n' +
      '/start - Start the bot\n' +
      '/help - Show this help message\n' +
      '/info - About this bot\n' +
      '/products - Browse products\n' +
      '/order - Place an order\n' +
      '/admin - Admin panel (admins only)\n'
  );
};

export const handleInfo = async (ctx) => {
  await ctx.reply(
    'This bot is connected to our web platform. You can browse products, place orders, ' +
      'and receive notifications about your account and orders directly here.'
  );
};

export const handleProducts = async (ctx) => {
  const products = await Product.find({ isActive: true }).limit(10).sort({ createdAt: -1 });
  if (!products.length) {
    await ctx.reply('No products available right now.');
    return;
  }
  await ctx.reply('📦 Available products:', productsInlineKeyboard(products));
};

export const handleProductCallback = async (ctx) => {
  const productId = ctx.callbackQuery.data.replace('product_', '');
  const product = await Product.findById(productId);
  await ctx.answerCbQuery();
  if (!product) {
    await ctx.reply('Product not found.');
    return;
  }
  await ctx.reply(
    `📦 *${product.title}*\n${product.description}\n💰 Price: $${product.price}\n📦 Stock: ${product.stock}\n\nUse /order to purchase.`,
    { parse_mode: 'Markdown' }
  );
};
