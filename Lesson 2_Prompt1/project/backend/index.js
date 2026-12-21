const API_URL =
  "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchangenew?json";

async function getExchangeRates() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(
      `Не вдалося отримати курс валют: ${response.status} ${response.statusText}`,
    );
  }

  const rates = await response.json();
  if (!Array.isArray(rates)) {
    throw new Error("НБУ повернув дані у неочікуваному форматі");
  }

  return rates;
}

function formatRate(rate) {
  return typeof rate === "number" ? rate.toFixed(4) : "-";
}

async function main() {
  try {
    const rates = await getExchangeRates();
    const currencies = new Map(
      rates.map((currency) => [currency.r030, currency]),
    );

    const table = [
      {
        Валюта: "UAH",
        Назва: "Українська гривня",
        "Курс до UAH": "1.0000",
      },
      {
        Валюта: "USD",
        Назва: currencies.get(840)?.txt ?? "Долар США",
        "Курс до UAH": formatRate(currencies.get(840)?.rate),
      },
      {
        Валюта: "EUR",
        Назва: currencies.get(978)?.txt ?? "Євро",
        "Курс до UAH": formatRate(currencies.get(978)?.rate),
      },
    ];

    console.table(table);
  } catch (error) {
    console.error(
      `Помилка: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exitCode = 1;
  }
}

main();
