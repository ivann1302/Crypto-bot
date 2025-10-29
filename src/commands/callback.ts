import { Context } from 'telegraf';
import { CoinGeckoService } from '../services/coingecko';
import { formatPrice, formatLastUpdate, formatPriceWithTime } from '../utils/formatter';
import { getCoinSymbol } from '../utils/constants';
import { getCurrencyButtons, getActionButtons, getCoinButtons } from '../utils/keyboards';
import { Logger } from '../utils/logger';
import { getUserState, setUserState, clearUserState, handleCoinSelection } from './start';

const coinGeckoService = new CoinGeckoService();
const logger = new Logger();

export async function handleCallback(ctx: Context): Promise<void> {
  try {
    const callbackData = (ctx.callbackQuery as any)?.data;
    const userId = ctx.from?.id;
    
    if (!callbackData || !userId) return;

    logger.logRequest('callback', userId, ctx.from?.username);

    if (callbackData.startsWith('coin_')) {
      const coinId = callbackData.replace('coin_', '');
      await handleCoinSelection(ctx, coinId);
      return;
    }

    if (callbackData.startsWith('currency_')) {
      const [, coinId, currency] = callbackData.split('_');
      await handleCurrencySelection(ctx, coinId, currency);
      return;
    }

    if (callbackData === 'refresh') {
      await handleRefresh(ctx);
      return;
    }

    if (callbackData === 'back') {
      await handleBackToCurrency(ctx);
      return;
    }

    if (callbackData === 'main_menu') {
      await handleMainMenu(ctx);
      return;
    }

  } catch (error) {
    logger.logError(error instanceof Error ? error.message : 'Неизвестная ошибка', 'callback');
    await ctx.answerCbQuery('Произошла ошибка. Попробуйте позже.');
  }
}


function createPriceResponse(coinId: string, price: number, currency: string): string {
  const coinSymbol = getCoinSymbol(coinId);
  const formattedPrice = formatPrice(price, currency);
  const stats = logger.getStats();
  const lastUpdate = stats.lastUpdateTime ? formatLastUpdate(stats.lastUpdateTime) : 'никогда';
  return formatPriceWithTime(coinSymbol, formattedPrice, lastUpdate, currency);
}

async function handleCurrencySelection(ctx: Context, coinId: string, currency: string): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;

  setUserState(userId, { selectedCoin: coinId, selectedCurrency: currency });
  
  await ctx.editMessageText('Загрузка цены...');
  await ctx.answerCbQuery();

  try {
    const prices = await coinGeckoService.getPrice([coinId], currency);
    logger.logPriceUpdate([coinId], currency);

    const price = prices[coinId]?.[currency];
    if (!price) {
      throw new Error('Не удалось получить цену');
    }

    const replyMarkup = getActionButtons();
    const response = createPriceResponse(coinId, price, currency);

    await ctx.editMessageText(response, replyMarkup);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
    logger.logError(errorMessage, 'currency selection');
    
    await ctx.answerCbQuery(`Ошибка: ${errorMessage}`);
    
    const replyMarkup = getCurrencyButtons(coinId);

    await ctx.editMessageText(
      `Ошибка при получении цены: ${errorMessage}\n\nВыберите валюту:`,
      replyMarkup
    );
  }
}

async function handleRefresh(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;

  const state = getUserState(userId);
  if (!state.selectedCoin || !state.selectedCurrency) {
    await ctx.answerCbQuery('Ошибка: не выбран актив или валюта');
    return;
  }

  const cacheKey = `${state.selectedCoin}_${state.selectedCurrency}`;
  coinGeckoService.clearCacheEntry(cacheKey);
  
  try {
    const prices = await coinGeckoService.getPrice([state.selectedCoin], state.selectedCurrency);
    const price = prices[state.selectedCoin]?.[state.selectedCurrency];
    
    if (!price) {
      await ctx.answerCbQuery('Ошибка: не удалось получить цену');
      return;
    }

    await ctx.editMessageText('Обновление...');
    await ctx.answerCbQuery();
    
    const replyMarkup = getActionButtons();
    const response = createPriceResponse(state.selectedCoin, price, state.selectedCurrency);

    try {
      await ctx.editMessageText(response, replyMarkup);
      await ctx.answerCbQuery();
    } catch (editError: any) {
      if (editError?.response?.error_code === 400 && editError?.response?.description?.includes('not modified')) {
        await ctx.answerCbQuery('Цена не изменилась');
        return;
      }
      throw editError;
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Неизвестная ошибка';
    logger.logError(errorMessage, 'refresh');
    
    await ctx.answerCbQuery('Ошибка при обновлении');
    
    const replyMarkup = getCurrencyButtons(state.selectedCoin);

    await ctx.editMessageText(
      `Ошибка при получении цены: ${errorMessage}\n\nВыберите валюту:`,
      replyMarkup
    );
  }
}

async function handleBackToCurrency(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;

  const state = getUserState(userId);
  if (!state.selectedCoin) {
    await ctx.answerCbQuery('Ошибка: актив не выбран');
    return;
  }

  await handleCoinSelection(ctx, state.selectedCoin);
}

async function handleMainMenu(ctx: Context): Promise<void> {
  clearUserState(ctx.from?.id || 0);
  
  const replyMarkup = getCoinButtons();

  await ctx.editMessageText('Выберите валюту, чтобы узнать текущую цену:', replyMarkup);
  await ctx.answerCbQuery();
}
