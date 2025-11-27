
import { MarketData } from "../types";

export const getPrices = (data: MarketData[]): number[] => data.map(d => d.price);

export const calculateSMA = (prices: number[], period: number): number => {
  if (prices.length < period) return prices[prices.length - 1];
  const slice = prices.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
};

export const calculateEMA = (prices: number[], period: number): number[] => {
  const k = 2 / (period + 1);
  let ema = prices[0];
  const emas = [ema];
  for (let i = 1; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
    emas.push(ema);
  }
  return emas;
};

export const getHighLow = (prices: number[], period: number) => {
  if (prices.length < period) return { high: Math.max(...prices), low: Math.min(...prices) };
  const slice = prices.slice(-period);
  return {
    high: Math.max(...slice),
    low: Math.min(...slice)
  };
};

export const calculateRSI = (prices: number[], period: number = 14): number => {
  if (prices.length < period + 1) return 50;

  const changes = prices.slice(1).map((price, i) => price - prices[i]);
  const gains = changes.map(c => c > 0 ? c : 0);
  const losses = changes.map(c => c < 0 ? -c : 0);

  // First average
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  // Smoothed averages
  for (let i = period; i < changes.length; i++) {
    avgGain = ((avgGain * (period - 1)) + gains[i]) / period;
    avgLoss = ((avgLoss * (period - 1)) + losses[i]) / period;
  }

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

export const calculateStochastic = (data: MarketData[], period: number = 14) => {
  if (data.length < period) return { k: 50, d: 50 };
  
  const slice = data.slice(-period);
  const low = Math.min(...slice.map(d => d.low || d.price));
  const high = Math.max(...slice.map(d => d.high || d.price));
  const current = data[data.length - 1].price;
  
  let k = ((current - low) / (high - low)) * 100;
  // Clamp K between 0 and 100
  k = Math.max(0, Math.min(100, k));
  
  // Simple Moving Average of K for D (3-period usually)
  // For simulation simplicity, we return K as D here or allow previous K values to smooth
  return { k, d: k }; 
};

export const calculateATR = (data: MarketData[], period: number = 14): number => {
  if (data.length < period + 1) return 0;
  
  // True Range calculation
  const trs = [];
  for(let i = 1; i < data.length; i++) {
    const high = data[i].high || data[i].price;
    const low = data[i].low || data[i].price;
    const closePrev = data[i-1].price;
    
    const tr = Math.max(
      high - low,
      Math.abs(high - closePrev),
      Math.abs(low - closePrev)
    );
    trs.push(tr);
  }
  
  // Simple average of TRs for ATR
  const slice = trs.slice(-period);
  return slice.reduce((a,b) => a+b, 0) / period;
};

export const calculatePivotPoints = (data: MarketData[]) => {
   if (data.length < 2) return { pivot: 0, r1: 0, s1: 0 };
   const last = data[data.length - 1];
   const high = last.high || last.price + 1; // fallback for mock
   const low = last.low || last.price - 1;
   const close = last.price;
   
   const pivot = (high + low + close) / 3;
   const r1 = (2 * pivot) - low;
   const s1 = (2 * pivot) - high;
   
   return { pivot, r1, s1 };
};

export const calculateMACD = (prices: number[]) => {
  if (prices.length < 26) return { macd: 0, signal: 0, histogram: 0 };

  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const signalLine = calculateEMA(macdLine, 9);
  
  const currentMACD = macdLine[macdLine.length - 1];
  const currentSignal = signalLine[signalLine.length - 1];

  return {
    macd: currentMACD,
    signal: currentSignal,
    histogram: currentMACD - currentSignal
  };
};

export const analyzeTrend = (prices: number[]): 'BULLISH' | 'BEARISH' | 'NEUTRAL' => {
  if (prices.length < 50) return 'NEUTRAL';
  const sma20 = calculateSMA(prices, 20);
  const sma50 = calculateSMA(prices, 50);
  
  if (sma20 > sma50) return 'BULLISH';
  if (sma20 < sma50) return 'BEARISH';
  return 'NEUTRAL';
};

export const calculateBollingerBands = (prices: number[], period: number = 20, stdDevMultiplier: number = 2) => {
  if (prices.length < period) return { upper: prices[prices.length-1], middle: prices[prices.length-1], lower: prices[prices.length-1] };
  
  const slice = prices.slice(-period);
  const mean = slice.reduce((a, b) => a + b, 0) / period;
  
  const squaredDiffs = slice.map(p => Math.pow(p - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period;
  const stdDev = Math.sqrt(variance);

  return {
    upper: mean + (stdDev * stdDevMultiplier),
    middle: mean,
    lower: mean - (stdDev * stdDevMultiplier)
  };
};
