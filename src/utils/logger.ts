export class Logger {
  private requestCount = 0;
  private lastUpdateTime: Date | null = null;

  logRequest(command: string, userId: number, username?: string): void {
    this.requestCount++;
    const userInfo = username ? `@${username}` : `ID:${userId}`;
    console.log(`[${new Date().toISOString()}] Запрос: ${command} от ${userInfo}`);
  }

  logPriceUpdate(coins: string[], currency: string): void {
    this.lastUpdateTime = new Date();
    console.log(`[${this.lastUpdateTime.toISOString()}] Обновление курса: ${coins.join(', ')} в ${currency.toUpperCase()}`);
  }

  logError(error: string, context?: string): void {
    const contextInfo = context ? ` [${context}]` : '';
    console.error(`[${new Date().toISOString()}] ОШИБКА${contextInfo}: ${error}`);
  }

  getStats() {
    return {
      requestCount: this.requestCount,
      lastUpdateTime: this.lastUpdateTime
    };
  }
}
