import { Markup } from 'telegraf';

export const mainReplyKeyboard = Markup.keyboard([
  ['ℹ️ Info', '📦 Products'],
  ['🆘 Help'],
]).resize();

export const productsInlineKeyboard = (products) =>
  Markup.inlineKeyboard(
    products.map((p) => [Markup.button.callback(`${p.title} - $${p.price}`, `product_${p._id}`)])
  );

export const adminInlineKeyboard = Markup.inlineKeyboard([
  [Markup.button.callback('📊 Stats', 'admin_stats')],
  [Markup.button.callback('👥 Users', 'admin_users')],
  [Markup.button.callback('📢 Broadcast', 'admin_broadcast')],
]);
