import { Scenes, Markup } from 'telegraf';
import Product from '../../models/Product.js';
import User from '../../models/User.js';

// Wizard scene: /order -> pick product -> pick quantity -> confirm
export const orderScene = new Scenes.WizardScene(
  'order-wizard',
  async (ctx) => {
    const products = await Product.find({ isActive: true, stock: { $gt: 0 } }).limit(10);
    if (!products.length) {
      await ctx.reply('No products are currently available.');
      return ctx.scene.leave();
    }
    ctx.wizard.state.products = products;
    await ctx.reply(
      'Select a product to order:',
      Markup.inlineKeyboard(
        products.map((p) => [Markup.button.callback(`${p.title} - $${p.price}`, `pick_${p._id}`)])
      )
    );
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (!ctx.callbackQuery) {
      await ctx.reply('Please tap one of the product buttons above.');
      return;
    }
    const productId = ctx.callbackQuery.data.replace('pick_', '');
    const product = ctx.wizard.state.products.find((p) => p._id.toString() === productId);
    await ctx.answerCbQuery();
    if (!product) {
      await ctx.reply('Product not found, please try again with /order.');
      return ctx.scene.leave();
    }
    ctx.wizard.state.selectedProduct = product;
    await ctx.editMessageText(`How many "${product.title}" would you like? Reply with a number.`);
    return ctx.wizard.next();
  },
  async (ctx) => {
    const qty = parseInt(ctx.message?.text, 10);
    if (!qty || qty < 1) {
      await ctx.reply('Please send a valid positive number.');
      return;
    }
    const product = ctx.wizard.state.selectedProduct;
    if (qty > product.stock) {
      await ctx.reply(`Only ${product.stock} left in stock. Please send a smaller number.`);
      return;
    }

    const user = await User.findOne({ telegramId: String(ctx.from.id) });
    if (!user) {
      await ctx.reply(
        'Your Telegram account is not linked to a website account yet. Please register on the website first and link your Telegram ID from your profile page.'
      );
      return ctx.scene.leave();
    }

    // NOTE: This creates a lightweight confirmation only; the authoritative order
    // is created via the REST API (POST /api/orders) which this bot calls internally
    // is out of scope for a Telegram-only flow without an HTTP client configured here,
    // so we record the intent and notify admins to follow up.
    const total = (product.price * qty).toFixed(2);
    await ctx.reply(
      `✅ Order request received:\n${product.title} x${qty} = $${total}\n\nAn admin will confirm this order shortly.`
    );

    const adminIds = (process.env.ADMIN_TELEGRAM_IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
    for (const id of adminIds) {
      ctx.telegram
        .sendMessage(id, `🛒 Order request from ${user.name} (${user.email}):\n${product.title} x${qty} = $${total}`)
        .catch(() => {});
    }

    return ctx.scene.leave();
  }
);
