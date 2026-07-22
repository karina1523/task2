import { Scenes } from 'telegraf';
import User from '../../models/User.js';
import { isAdmin } from '../handlers/admin.handler.js';
import { confirmBroadcastKeyboard } from '../keyboards/admin.keyboard.js';

// Wizard scene: /broadcast -> ask for text -> confirm -> send to all users with a telegramId
export const broadcastScene = new Scenes.WizardScene(
  'broadcast-wizard',
  async (ctx) => {
    if (!isAdmin(ctx.from.id)) {
      await ctx.reply('⛔ This command is for administrators only.');
      return ctx.scene.leave();
    }
    await ctx.reply('✍️ Send the message text you want to broadcast to all users (or /cancel):');
    return ctx.wizard.next();
  },
  async (ctx) => {
    if (ctx.message?.text === '/cancel') {
      await ctx.reply('Broadcast cancelled.');
      return ctx.scene.leave();
    }
    if (!ctx.message?.text) {
      await ctx.reply('Please send plain text.');
      return;
    }
    ctx.wizard.state.broadcastText = ctx.message.text;
    await ctx.reply(
      `You are about to send this message to all users:\n\n"${ctx.message.text}"`,
      confirmBroadcastKeyboard
    );
    return ctx.wizard.next();
  },
  async (ctx) => {
    // handled by action handlers registered on the scene below
    return;
  }
);

broadcastScene.action('broadcast_confirm', async (ctx) => {
  const text = ctx.wizard.state.broadcastText;
  await ctx.answerCbQuery();

  const users = await User.find({ telegramId: { $ne: null } }).select('telegramId');
  let sent = 0;
  for (const user of users) {
    try {
      await ctx.telegram.sendMessage(user.telegramId, `📢 ${text}`);
      sent += 1;
    } catch (err) {
      console.error(`Broadcast failed for ${user.telegramId}:`, err.message);
    }
  }

  await ctx.editMessageText(`✅ Broadcast sent to ${sent} user(s).`);
  return ctx.scene.leave();
});

broadcastScene.action('broadcast_cancel', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.editMessageText('❌ Broadcast cancelled.');
  return ctx.scene.leave();
});
