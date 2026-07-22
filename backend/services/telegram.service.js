// Thin wrapper so controllers can notify the bot without importing Telegraf directly.
// The bot instance is injected at startup via setBotInstance() to avoid circular imports.

let botInstance = null;

export const setBotInstance = (bot) => {
  botInstance = bot;
};

export const notifyAdmins = async (text) => {
  if (!botInstance) return;
  const adminIds = (process.env.ADMIN_TELEGRAM_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  await Promise.all(
    adminIds.map((id) =>
      botInstance.telegram.sendMessage(id, text).catch((err) => {
        console.error(`Failed to notify admin ${id}:`, err.message);
      })
    )
  );
};

export const notifyUserByTelegramId = async (telegramId, text) => {
  if (!botInstance || !telegramId) return;
  try {
    await botInstance.telegram.sendMessage(telegramId, text);
  } catch (err) {
    console.error(`Failed to notify user ${telegramId}:`, err.message);
  }
};
