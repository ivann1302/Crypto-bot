import { Context } from 'telegraf';
import { CoinGeckoService } from '../services/coingecko';
import { formatPriceResponse } from '../utils/formatter';
import { isValidCoinId, SUPPORTED_COINS } from '../utils/constants';
import { Logger } from '../utils/logger';

const coinGeckoService = new CoinGeckoService();
const logger = new Logger();

export async function handlePriceCommand(ctx: Context): Promise<void> {
  try {
    const messageText = (ctx.message as any)?.text || '';
    const args = messageText.split(' ').slice(1);
    
    const userId = ctx.from?.id;
    const username = ctx.from?.username;
    if (userId) {
      logger.logRequest('/price', userId, username);
    }

    if (args.length === 0) {
      await ctx.reply(
        'Использование: /price <криптовалюта1> [криптовалюта2] ...\n\n' +
        'Примеры:\n' +
        '/price bitcoin\n' +
        '/price bitcoin ethereum\n' +
        '/price bitcoin ethereum tron'
      );
      return;
    }

    const invalidCoins = args.filter((coin: string) => !isValidCoinId(coin));
    if (invalidCoins.length > 0) {
      await ctx.reply(
        `Неизвестные криптовалюты: ${invalidCoins.join(', ')}\n\n` +
        `Доступные валюты: ${SUPPORTED_COINS.slice(0, 5).join(', ')}`
      );
      return;
    }

    const loadingMessage = await ctx.reply('Загрузка цен...');
    
    try {
      const prices = await coinGeckoService.getPrice(args, 'usd');
      logger.logPriceUpdate(args, 'usd');
      const response = formatPriceResponse(prices, 'usd', args);
      
      await ctx.telegram.editMessageText(
        ctx.chat!.id,
        loadingMessage.message_id,
        undefined,
        response
      );
    } catch (error) {
      await ctx.telegram.deleteMessage(ctx.chat!.id, loadingMessage.message_id);
      throw error;
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
    logger.logError(errorMessage, 'price command');
    
    await ctx.reply(
      `Ошибка при получении цен: ${errorMessage}\n\n` +
      'Попробуйте позже или проверьте правильность названий криптовалют.'
    );
  }
}
