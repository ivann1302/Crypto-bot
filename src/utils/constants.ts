export const COIN_DATA: Record<string, string> = {
  bitcoin: 'BTC',
  ethereum: 'ETH',
  tron: 'TRX',
  dogecoin: 'DOGE',
  solana: 'SOL'
};

export const MAIN_COINS = ['bitcoin', 'ethereum', 'tron', 'dogecoin', 'solana'];

export function getCoinSymbol(coinId: string): string {
  return COIN_DATA[coinId] || coinId.toUpperCase();
}

export function isValidCoinId(coinId: string): boolean {
  return coinId in COIN_DATA;
}

export function getCurrencySymbol(currency: string): string {
  const currencyMap: Record<string, string> = {
    usd: '$',
    eur: '€',
    rub: '₽'
  };
  return currencyMap[currency.toLowerCase()] || currency.toUpperCase();
}

export const SUPPORTED_COINS = Object.keys(COIN_DATA);
