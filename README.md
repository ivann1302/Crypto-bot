#Telegram Crypto Bot

Бот для получения цен криптовалют через Telegram

Bot username: @Crpto_tst_bot
Token: 8261302601:AAEaySILKXYiWCbcuJa5LYfDL5LW1bvwFy4

##  Как запустить

Установите зависимости:
```bash
npm install
```

Создайте файл `.env`:
```
BOT_TOKEN=ваш_токен_бота
```

 Скомпилируйте и запустите:
```bash
npm run build
npm start
```

##  Как использовать

###  Команда /price
```
/price bitcoin
/price bitcoin ethereum
/price bitcoin ethereum tron
```

Бот вернёт:
```
BTC: $67 431
ETH: $2 754
```
    
###  Inline-меню
- Отправьте `/start`
- Выберите криптовалюту (BTC, ETH, TRX и т.д.)
- Выберите валюту (USD, EUR, RUB)
- Получите цену
