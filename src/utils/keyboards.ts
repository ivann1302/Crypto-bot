import { Markup } from 'telegraf';
import { MAIN_COINS, COIN_DATA } from './constants';

export function getCurrencyButtons(coinId: string) {
  return Markup.inlineKeyboard([
    [Markup.button.callback('USD', `currency_${coinId}_usd`)],
    [Markup.button.callback('EUR', `currency_${coinId}_eur`)],
    [Markup.button.callback('RUB', `currency_${coinId}_rub`)],
    [Markup.button.callback('Назад', 'main_menu')]
  ]);
}

export function getActionButtons() {
  return Markup.inlineKeyboard([
    [Markup.button.callback('Обновить', 'refresh')],
    [Markup.button.callback('Выбрать другую валюту', 'back')]
  ]);
}

export function getCoinButtons() {
  const buttons = MAIN_COINS.map(coinId => 
    Markup.button.callback(`${COIN_DATA[coinId]}`, `coin_${coinId}`)
  );
  return Markup.inlineKeyboard(buttons.map(btn => [btn]));
}
