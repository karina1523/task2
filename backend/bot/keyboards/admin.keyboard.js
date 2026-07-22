import { Markup } from 'telegraf';

export const confirmBroadcastKeyboard = Markup.inlineKeyboard([
  Markup.button.callback('✅ Confirm', 'broadcast_confirm'),
  Markup.button.callback('❌ Cancel', 'broadcast_cancel'),
]);
