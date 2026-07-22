import { Telegraf, Scenes, session } from 'telegraf';
import {
  handleStart,
  handleHelp,
  handleInfo,
  handleProducts,
  handleProductCallback,
} from './handlers/start.handler.js';
import { handleAdminPanel, handleStats, handleUsersList, isAdmin } from './handlers/admin.handler.js';
import { broadcastScene } from './scenes/broadcast.scene.js';
import { orderScene } from './scenes/order.scene.js';
import { mainReplyKeyboard } from './keyboards/main.keyboard.js';
import { setBotInstance } from '../services/telegram.service.js';

export const createBot = () => {
  const bot = new Telegraf(process.env.BOT_TOKEN);

  const stage = new Scenes.Stage([broadcastScene, orderScene]);
  bot.use(session());
  bot.use(stage.middleware());

  // Core commands
  bot.start(handleStart);
  bot.help(handleHelp);
  bot.command('info', handleInfo);
  bot.command('products', handleProducts);
  bot.command('order', (ctx) => ctx.scene.enter('order-wizard'));

  // Admin commands
  bot.command('admin', handleAdminPanel);
  bot.command('stats', handleStats);
  bot.command('users', handleUsersList);
  bot.command('broadcast', (ctx) => ctx.scene.enter('broadcast-wizard'));

  // Reply keyboard text shortcuts
  bot.hears('ℹ️ Info', handleInfo);
  bot.hears('📦 Products', handleProducts);
  bot.hears('🆘 Help', handleHelp);

  // Inline keyboard callbacks
  bot.action(/^product_/, handleProductCallback);
  bot.action('admin_stats', handleStats);
  bot.action('admin_users', handleUsersList);
  bot.action('admin_broadcast', (ctx) => {
    ctx.answerCbQuery();
    return ctx.scene.enter('broadcast-wizard');
  });

  bot.catch((err, ctx) => {
    console.error(`Bot error for update ${ctx.updateType}:`, err);
  });

  setBotInstance(bot);
  return bot;
};

// Starts the bot in either polling (development) or webhook (production) mode,
// controlled by the BOT_MODE environment variable.
export const launchBot = async (bot, app) => {
  const mode = process.env.BOT_MODE || 'polling';

  if (mode === 'webhook') {
    const webhookPath = '/api/bot/webhook';
    const webhookUrl = `${process.env.WEBHOOK_URL}${webhookPath}`;
    app.use(bot.webhookCallback(webhookPath));
    await bot.telegram.setWebhook(webhookUrl);
    console.log(`Telegram bot running in WEBHOOK mode: ${webhookUrl}`);
  } else {
    await bot.telegram.deleteWebhook().catch(() => {});
    bot.launch();
    console.log('Telegram bot running in POLLING mode');
  }

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
};
