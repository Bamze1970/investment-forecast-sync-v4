# Investment Forecast – Sync Embedded Firebase + Horizons

Тази версия връща хоризонтите:
- 1 седмица
- 1 месец
- Q1 / Q2 / Q3 / Q4
- 1Y / 2Y / 3Y / 4Y

Бележка:
- 1 седмица ползва текущата стойност, защото няма отделни source прогнози.
- За месец–3Y Solana използва наличните low/base/high сценарии.
- За 4Y всички активи използват low/base/high стойностите.
- Firebase config е вграден в app.js.
