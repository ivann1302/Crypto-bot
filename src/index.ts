import { Telegraf } from 'telegraf';
import dotenv from 'dotenv';
import { handlePriceCommand } from './commands/price';
import { handleStartCommand } from './commands/start';
import { handleCallback } from './commands/callback';

dotenv.config();

if (!process.env.BOT_TOKEN) {
  console.error('Ошибка: BOT_TOKEN не найден в переменных окружения');
  process.exit(1);
}

const bot = new Telegraf(process.env.BOT_TOKEN);

bot.start(handleStartCommand);

bot.command('price', handlePriceCommand);

bot.on('callback_query', handleCallback);

bot.help((ctx) => {
  ctx.reply('Доступные команды:\n\n' +
    '/start - начать работу\n' +
    '/price <криптовалюта> - получить цены\n\n' +
    'Примеры:\n' +
    '/price bitcoin\n' +
    '/price bitcoin ethereum tron');
});

bot.launch().then(() => {
  console.log('Бот запущен успешно!');
}).catch((error) => {
  console.error('Ошибка запуска бота:', error);
  process.exit(1);
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
