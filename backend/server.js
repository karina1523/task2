import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { createBot, launchBot } from './bot/bot.js';

const PORT = process.env.PORT || 5000;

const start = async () => {
  // 1. Подключаемся к базе данных через твой встроенный конфиг
  await connectDB();

  // 2. Инициализируем и запускаем бота
  const bot = createBot();
  await launchBot(bot, app);

  // 3. Запускаем Express сервер
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});