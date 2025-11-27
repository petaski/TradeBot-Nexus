

export enum TradeType {
  CALL = 'CALL',
  PUT = 'PUT',
  DIGIT_MATCH = 'DIGIT_MATCH',
  DIGIT_DIFF = 'DIGIT_DIFF',
  DIGIT_OVER = 'DIGIT_OVER',
  DIGIT_UNDER = 'DIGIT_UNDER',
  DIGIT_EVEN = 'DIGIT_EVEN',
  DIGIT_ODD = 'DIGIT_ODD'
}

export type AccountType = 'DEMO' | 'REAL';
export type TradingDirection = 'BOTH' | 'CALL_ONLY' | 'PUT_ONLY';
export type Language = 'EN' | 'PT';
export type SignalStatus = 'STRONG_BUY' | 'BUY' | 'WAIT' | 'SELL' | 'STRONG_SELL' | 'CONFIRMING';

export interface Trade {
  id: string;
  botId?: string; // Link trade to a bot
  symbol: string;
  amount: number;
  type: TradeType;
  entryPrice: number;
  exitPrice?: number;
  profit?: number;
  timestamp: number;
  duration: number; // Duration in seconds
  status: 'OPEN' | 'WON' | 'LOST';
  accountType: AccountType;
  prediction?: number;
  resultDigit?: number;
}

export interface BotConfig {
  id: string;
  name: string;
  strategy: 'MARTINGALE' | 'RSI' | 'EMA_CROSSOVER' | 'BREAKOUT' | 'VOLATILITY' | 'DIGIT' | 'XML_TREND' | 'IMPORTED';
  symbol: string;
  active: boolean;
  performance?: number;
  tradeType?: TradeType;
  prediction?: number;
  parameters: {
    stake: number;
    multiplier?: number; // For Martingale
    maxTrades?: number; // For Martingale
    rsiPeriod?: number; // For RSI
    overbought?: number; // For RSI
    oversold?: number; // For RSI
    analysisTicks?: number; // For Digit Analysis
    threshold?: number; // For Digit Analysis
    takeProfit?: number;
    stopLoss?: number;
    [key: string]: any;
  };
}

export interface PresetBot {
  id: string;
  name: string;
  description: string;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  minBalance: number;
  strategyType: BotConfig['strategy'];
  defaultConfig: {
    symbol: string;
    tradeType: TradeType;
    prediction?: number;
    parameters: BotConfig['parameters'];
  };
}

export interface MarketData {
  time: string;
  timestamp: number; // Unix timestamp for charting
  price: number; // Close price
  open?: number;
  high?: number;
  low?: number;
  rsi?: number;
  bollinger?: {
    upper: number;
    middle: number;
    lower: number;
  };
}

export interface TechnicalIndicators {
  rsi: number;
  sma20: number;
  sma50: number;
  macd: { macd: number; signal: number; histogram: number };
  trend: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'SUCCESS' | 'ERROR' | 'INFO' | 'WARNING';
  timestamp: number;
}

export interface SessionLimits {
  maxDailyLoss: number;
  targetDailyProfit: number;
  active: boolean;
}

export type MessageType = 'text' | 'image' | 'video' | 'file' | 'system';

export interface ChatMessage {
  id: string;
  user: string;
  text: string;
  timestamp: number;
  isMe: boolean;
  type: MessageType;
  attachmentUrl?: string; // For images/videos
  fileName?: string; // For files
}

export interface AIAnalysisResult {
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  confidence: number;
  reasoning: string;
  suggestedAction: 'BUY' | 'SELL' | 'HOLD';
}