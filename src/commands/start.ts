import { Context } from 'telegraf';
import { getCoinButtons, getCurrencyButtons } from '../utils/keyboards';

interface UserState {
  selectedCoin?: string;
  selectedCurrency?: string;
}

const userStates = new Map<number, UserState>();

export async function handleStartCommand(ctx: Context): Promise<void> {
  const userId = ctx.from?.id;
  
  if (userId) {
    userStates.set(userId, {});
    
    const replyMarkup = getCoinButtons();

    await ctx.reply(
      'Выберите валюту, чтобы узнать текущую цену:',
      replyMarkup
    );
  }
}

export async function handleCoinSelection(ctx: Context, coinId: string): Promise<void> {
  const userId = ctx.from?.id;
  if (!userId) return;

  const state = userStates.get(userId) || {};
  state.selectedCoin = coinId;
  userStates.set(userId, state);

  const replyMarkup = getCurrencyButtons(coinId);

  await ctx.editMessageText(
    'Выберите фиатную валюту:',
    replyMarkup
  );
  await ctx.answerCbQuery();
}

export function getUserState(userId: number): UserState {
  return userStates.get(userId) || {};
}

export function setUserState(userId: number, state: UserState): void {
  userStates.set(userId, state);
}

export function clearUserState(userId: number): void {
  userStates.delete(userId);
}
