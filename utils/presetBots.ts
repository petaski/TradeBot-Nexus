

import { PresetBot, TradeType } from "../types";

export const PRESET_BOTS: PresetBot[] = [
  {
    id: "xml_trend_master",
    name: "XML Trend Master",
    description: "Trend following: EMA(20)>EMA(50) + MACD(12,26,9)>Signal + RSI(14) Bullish Cross.",
    risk: "MEDIUM",
    minBalance: 80,
    strategyType: "XML_TREND",
    defaultConfig: {
      symbol: "R_100",
      tradeType: TradeType.CALL,
      parameters: { stake: 1.0, multiplier: 2.1, rsiPeriod: 14 }
    }
  },
  {
    id: "xml_rsi_scalper",
    name: "RSI 2-Period Extreme",
    description: "High-frequency scalper using RSI(2) on Volatility 100. Trades on extreme overbought/oversold levels (80/10).",
    risk: "HIGH",
    minBalance: 150,
    strategyType: "RSI",
    defaultConfig: {
      symbol: "R_100",
      tradeType: TradeType.CALL, 
      parameters: { stake: 0.5, multiplier: 1.041, rsiPeriod: 2, overbought: 80, oversold: 10 }
    }
  },
  {
    id: "xml_soros_r10",
    name: "RSI Soros R_10",
    description: "RSI(14) Reversion on Volatility 10. Trades PUT on Overbought (70) and CALL on Oversold (30).",
    risk: "MEDIUM",
    minBalance: 50,
    strategyType: "RSI",
    defaultConfig: {
      symbol: "R_10",
      tradeType: TradeType.CALL, 
      parameters: { stake: 0.35, multiplier: 1.5, rsiPeriod: 14, overbought: 70, oversold: 30 }
    }
  },
  {
    id: "fox_money_management",
    name: "Fox Money Management",
    description: "Resistance/Support strategy optimized for Volatility 50 with smart money management.",
    risk: "MEDIUM",
    minBalance: 60,
    strategyType: "BREAKOUT",
    defaultConfig: {
      symbol: "R_50",
      tradeType: TradeType.CALL, 
      parameters: { stake: 1.0, multiplier: 2.11, maxTrades: 5 }
    }
  },
  {
    id: "7_stairs_ai",
    name: "7 Stairs AI",
    description: "Digit Under strategy. Analyzes digit history for 'staircase' pattern (Digit >= 7), entering 'Under 7'.",
    risk: "LOW",
    minBalance: 30,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "R_25",
      tradeType: TradeType.DIGIT_UNDER,
      prediction: 7,
      parameters: { stake: 0.5, multiplier: 3, maxTrades: 4, stopLoss: 50 }
    }
  },
  {
    id: "digit_diff_v1",
    name: "Digit Differ Pro",
    description: "Predicts digits that will differ from the last. High win rate strategy.",
    risk: "LOW",
    minBalance: 60,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "R_100",
      tradeType: TradeType.DIGIT_DIFF,
      prediction: 0, 
      parameters: { stake: 0.35, multiplier: 11, maxTrades: 2, stopLoss: 50 }
    }
  },
  {
    id: "smart_over_4",
    name: "Smart Over 4",
    description: "Waits for last digit <= 4 to purchase 'Digit Over 4'.",
    risk: "MEDIUM",
    minBalance: 50,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "R_100",
      tradeType: TradeType.DIGIT_OVER,
      prediction: 4,
      parameters: { stake: 1.0, multiplier: 1.2, maxTrades: 6 }
    }
  },
  {
    id: "tech_titan",
    name: "Technical Titan",
    description: "Combines RSI, SMA, and Bollinger Bands for precision entries.",
    risk: "HIGH",
    minBalance: 250,
    strategyType: "RSI",
    defaultConfig: {
      symbol: "R_100",
      tradeType: TradeType.CALL, 
      parameters: { stake: 5.0, multiplier: 2.1, rsiPeriod: 12, overbought: 70, oversold: 30 }
    }
  },
  {
    id: "mpsu_management",
    name: "MPSU Management",
    description: "Digit Differ strategy utilizing 'Fruitfella' money management.",
    risk: "MEDIUM",
    minBalance: 50,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "R_75",
      tradeType: TradeType.DIGIT_DIFF,
      prediction: 5,
      parameters: { stake: 1.0, multiplier: 2.5, maxTrades: 6 }
    }
  },
  {
    id: "trend_surfer",
    name: "Trend Surfer",
    description: "EMA crossover strategy on 1HZ10V riding market momentum.",
    risk: "MEDIUM",
    minBalance: 50,
    strategyType: "EMA_CROSSOVER",
    defaultConfig: {
      symbol: "1HZ10V",
      tradeType: TradeType.CALL, 
      parameters: { stake: 1.0, multiplier: 2.1 }
    }
  },
  {
    id: "the_oracle",
    name: "The Oracle V1",
    description: "Waits for entry digit 4 to execute 'Digit Over 1'.",
    risk: "HIGH",
    minBalance: 40,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "1HZ10V",
      tradeType: TradeType.DIGIT_OVER,
      prediction: 1,
      parameters: { stake: 0.35, multiplier: 2.1, entryPoint: 4 }
    }
  },
  {
    id: "mad_riches",
    name: "Mad Riches",
    description: "Even/Odd strategy. Monitors for 2 consecutive identical parities and trades against streak.",
    risk: "HIGH",
    minBalance: 100,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "R_10",
      tradeType: TradeType.DIGIT_ODD, 
      prediction: 0, 
      parameters: { stake: 1.5, multiplier: 5.2 }
    }
  },
  {
    id: "under_6_signal",
    name: "Under 6 Signal",
    description: "Trades Digit Under 6 only when the last digit is 9.",
    risk: "LOW",
    minBalance: 20,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "1HZ10V",
      tradeType: TradeType.DIGIT_UNDER,
      prediction: 6,
      parameters: { stake: 0.5, multiplier: 2 }
    }
  },
  {
    id: "smart_under_6",
    name: "Smart Under 6",
    description: "Trigger Strategy: Waits for Last Digit 4 to enter a Digit Under 6 trade. Uses Martingale 2.0.",
    risk: "MEDIUM",
    minBalance: 30,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "R_100",
      tradeType: TradeType.DIGIT_UNDER,
      prediction: 6,
      parameters: { stake: 0.35, multiplier: 2, entryPoint: 4 }
    }
  },
  {
    id: "even_odd_pro",
    name: "Even/Odd Professional",
    description: "Analyses last 120 ticks. If Even/Odd > 55%, executes trade. Includes Martingale.",
    risk: "MEDIUM",
    minBalance: 50,
    strategyType: "DIGIT",
    defaultConfig: {
      symbol: "1HZ10V",
      tradeType: TradeType.DIGIT_EVEN,
      parameters: { stake: 0.5, multiplier: 2, analysisTicks: 120, threshold: 55, takeProfit: 5, stopLoss: 30 }
    }
  }
];