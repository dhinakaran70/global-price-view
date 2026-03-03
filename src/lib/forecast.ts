/**
 * Lightweight forecasting utilities
 * - Simple Moving Average (SMA)
 * - Linear Regression
 * - Confidence interval estimation
 */

export interface ForecastPoint {
  date: string; // ISO date string
  price: number;
  lower: number;
  upper: number;
}

/**
 * Linear regression on index → price
 */
function linearRegression(prices: number[]): { slope: number; intercept: number } {
  const n = prices.length;
  if (n === 0) return { slope: 0, intercept: 0 };

  let sumX = 0,
    sumY = 0,
    sumXY = 0,
    sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += prices[i];
    sumXY += i * prices[i];
    sumX2 += i * i;
  }

  const denom = n * sumX2 - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

/**
 * Standard deviation of an array
 */
function stdDev(arr: number[]): number {
  const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
  const variance = arr.reduce((sum, v) => sum + (v - mean) ** 2, 0) / arr.length;
  return Math.sqrt(variance);
}

/**
 * Weighted Moving Average
 */
function weightedMA(prices: number[], window: number): number {
  const w = Math.min(window, prices.length);
  const slice = prices.slice(-w);
  let weightSum = 0;
  let valSum = 0;
  for (let i = 0; i < slice.length; i++) {
    const weight = i + 1;
    valSum += slice[i] * weight;
    weightSum += weight;
  }
  return valSum / weightSum;
}

/**
 * Predict future prices using a blend of linear regression + weighted MA
 */
export function predictPrices(
  historicalPrices: { date: string; price: number }[],
  daysAhead: number
): ForecastPoint[] {
  if (historicalPrices.length < 3) return [];

  const prices = historicalPrices.map((p) => p.price);
  const { slope, intercept } = linearRegression(prices);
  const n = prices.length;
  const sd = stdDev(prices);
  const wma = weightedMA(prices, 7);

  const lastDate = new Date(historicalPrices[historicalPrices.length - 1].date);
  const results: ForecastPoint[] = [];

  for (let i = 1; i <= daysAhead; i++) {
    const lrPrice = intercept + slope * (n - 1 + i);
    // Blend: 60% linear regression, 40% weighted MA momentum
    const momentum = wma + slope * i;
    const predicted = lrPrice * 0.6 + momentum * 0.4;

    // Confidence interval widens over time
    const ci = sd * 1.96 * Math.sqrt(i / n);

    const futureDate = new Date(lastDate);
    futureDate.setDate(futureDate.getDate() + i);

    results.push({
      date: futureDate.toISOString().split('T')[0],
      price: Math.max(0, Math.round(predicted * 100) / 100),
      lower: Math.max(0, Math.round((predicted - ci) * 100) / 100),
      upper: Math.round((predicted + ci) * 100) / 100,
    });
  }

  return results;
}
