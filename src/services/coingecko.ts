import axios, { AxiosResponse } from 'axios';

interface CoinGeckoPrice {
  [coinId: string]: {
    [fiatCurrency: string]: number;
  };
}

interface CachedPrice {
  price: number;
  timestamp: number;
}

export class CoinGeckoService {
  private readonly baseUrl = 'https://api.coingecko.com/api/v3';
  private readonly cache = new Map<string, CachedPrice>();
  private readonly cacheTimeout = 60 * 1000;

  async getPrice(coinIds: string[], fiatCurrency: string = 'usd'): Promise<CoinGeckoPrice> {
    const result: CoinGeckoPrice = {};
    const coinsToFetch: string[] = [];

    for (const coinId of coinIds) {
      const cacheKey = `${coinId}_${fiatCurrency}`;
      const cachedPrice = this.getCachedPrice(cacheKey);
      
      if (cachedPrice !== null) {
        result[coinId] = { [fiatCurrency]: cachedPrice };
      } else {
        coinsToFetch.push(coinId);
      }
    }

    if (coinsToFetch.length > 0) {
      try {
        console.log(`Запрос к CoinGecko API для ${coinsToFetch.join(', ')} в ${fiatCurrency}`);
        
        const response: AxiosResponse<CoinGeckoPrice> = await axios.get(
          `${this.baseUrl}/simple/price`,
          {
            params: {
              ids: coinsToFetch.join(','),
              vs_currencies: fiatCurrency,
              include_24hr_change: false
            },
            timeout: 10000
          }
        );

        for (const coinId of coinsToFetch) {
          const price = response.data[coinId]?.[fiatCurrency];
          if (price) {
            const cacheKey = `${coinId}_${fiatCurrency}`;
            this.setCachedPrice(cacheKey, price);
            result[coinId] = { [fiatCurrency]: price };
          }
        }

        console.log(`Получены данные от CoinGecko API`);
      } catch (error) {
        console.error('Ошибка при запросе к CoinGecko API:', error);
        throw this.handleApiError(error);
      }
    } else {
      console.log(`Используем кешированные данные для ${coinIds.join(', ')}`);
    }

    return result;
  }

  private getCachedPrice(cacheKey: string): number | null {
    const cached = this.cache.get(cacheKey);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > this.cacheTimeout) {
      this.cache.delete(cacheKey);
      return null;
    }

    return cached.price;
  }

  private setCachedPrice(cacheKey: string, price: number): void {
    this.cache.set(cacheKey, {
      price,
      timestamp: Date.now()
    });
  }


  private handleApiError(error: any): Error {
    if (error.code === 'ECONNABORTED') {
      return new Error('Таймаут запроса к CoinGecko API');
    }
    
    if (error.response?.status === 404) {
      return new Error('Криптовалюта не найдена');
    }
    
    if (error.response?.status === 429) {
      const retryAfter = error.response?.headers['retry-after'] || '60';
      return new Error(`Превышен лимит запросов. Подождите ${retryAfter} секунд.`);
    }
    
    if (error.response?.status >= 500) {
      return new Error('Сервер CoinGecko недоступен');
    }
    
    return new Error('Ошибка при получении данных от CoinGecko API');
  }

  clearCacheEntry(cacheKey: string): void {
    this.cache.delete(cacheKey);
    console.log(`Кеш для ${cacheKey} очищен`);
  }
}
