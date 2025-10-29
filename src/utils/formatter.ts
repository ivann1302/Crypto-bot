import { getCoinSymbol, getCurrencySymbol } from './constants';

export function formatPrice(price: number, currency: string): string {
  if (price >= 1) {
    return new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }
  
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 8
  }).format(price);
}

export function formatLastUpdate(lastUpdate: Date): string {
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - lastUpdate.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) {
    return 'только что';
  } else if (diffInMinutes === 1) {
    return '1 мин назад';
  } else {
    return `${diffInMinutes} мин назад`;
  }
}

export function formatPriceWithTime(coinSymbol: string, formattedPrice: string, lastUpdate: string, currency: string): string {
  const currencySymbol = getCurrencySymbol(currency);
  return `${coinSymbol}: ${currencySymbol}${formattedPrice}\nОбновлено: ${lastUpdate}`;
}

export function formatPriceResponse(
  prices: { [coinId: string]: { [currency: string]: number } }, 
  currency: string,
  order?: string[]
): string {
  let response = 'Текущие цены\n';
  const currencySymbol = getCurrencySymbol(currency);
  
  if (order) {
    order.forEach((coinId) => {
      const priceData = prices[coinId];
      if (priceData && priceData[currency]) {
        const coinSymbol = getCoinSymbol(coinId);
        const formatted = formatPrice(priceData[currency], currency);
        response += `${coinSymbol}: ${currencySymbol}${formatted}\n`;
      }
    });
  } else {
    Object.entries(prices).forEach(([coinId, priceData]) => {
      const price = priceData[currency];
      if (price) {
        const coinSymbol = getCoinSymbol(coinId);
        const formatted = formatPrice(price, currency);
        response += `${coinSymbol}: ${currencySymbol}${formatted}\n`;
      }
    });
  }
  
  return response.trim();
}
