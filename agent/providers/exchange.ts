import type { ExchangeRate } from "@ai-meter/shared";

export async function fetchExchangeRate(): Promise<ExchangeRate> {
  const res = await fetch("https://api.frankfurter.app/latest?from=EUR&to=USD");
  if (!res.ok) throw new Error(`Frankfurter API error: ${res.status}`);
  const data = (await res.json()) as { rates: { USD: number } };
  return {
    eurUsd: data.rates.USD,
    fetchedAt: new Date().toISOString(),
  };
}
