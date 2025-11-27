import React, { useState, useEffect, useRef } from 'react';
import { Dashboard } from './components/Dashboard';
import { TradingView } from './components/TradingView';
import { BotManager } from './components/BotManager';
import { History } from './components/History';
import { Settings } from './components/Settings';
import { Chat } from './components/Chat';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Trade, BotConfig, TradeType, MarketData, AccountType, TradingDirection, SessionLimits, Notification, Language } from './types';
import { calculateRSI, analyzeTrend, getPrices, calculateEMA, getHighLow, calculateBollingerBands, calculateMACD } from './utils/technicalAnalysis';
import { playEntrySound, playWinSound, playLossSound, playClickSound } from './utils/sound';
import { TRANSLATIONS } from './utils/translations';

const MOCK_API_DELAY = 1000;
// REALISM UPDATE: 1000ms (1 second) matches real "1s" Volatility Indices
const TICK_RATE_MS = 1000; 

interface BotRuntimeState {
  currentStake: number;
  losses: number;
  lastTradeTime: number;
  sessionProfit: number;
}

type ViewState = 'dashboard' | 'bots' | 'trading' | 'chat' | 'history' | 'settings';

// Helper: Box-Muller Transform for Gaussian (Normal) Distribution
// This creates realistic market noise (bell curve) instead of uniform randomness
const randn_bm = () => {
    let u = 0, v = 0;
    while(u === 0) u = Math.random(); // Converting [0,1) to (0,1)
    while(v === 0) v = Math.random();
    return Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
};

function App() {
  // --- Auth & View State ---
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('tradebot_api_token'));
  const [apiToken, setApiToken] = useState(() => localStorage.getItem('tradebot_api_token') || '');
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // --- Account & Settings ---
  const [accountType, setAccountType] = useState<AccountType>(() => {
    return (localStorage.getItem('tradebot_account_type') as AccountType) || 'DEMO';
  });
  const [tradingDirection, setTradingDirection] = useState<TradingDirection>(() => {
    return (localStorage.getItem('tradebot_trading_direction') as TradingDirection) || 'BOTH';
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('tradebot_sound_enabled') !== 'false';
  });
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('tradebot_language') as Language) || 'EN';
  });
  const [showSignals, setShowSignals] = useState(() => {
    return localStorage.getItem('tradebot_show_signals') !== 'false';
  });

  const [liveUsers, setLiveUsers] = useState(2438);

  const t = TRANSLATIONS[language];

  const navItems = [
    { id: 'dashboard', label: t.dashboard, icon: "M4 6a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" },
    { id: 'bots', label: t.bots, icon: "M13 10V3L4 14h7v7l9-11h-7z" },
    { id: 'chat', label: t.community, icon: "M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" },
    { id: 'history', label: t.history, icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
    { id: 'settings', label: t.settings, icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z" }
  ];

  // --- Financial Data ---
  const [demoBalance, setDemoBalance] = useState(() => {
    const saved = localStorage.getItem('tradebot_demo_balance');
    return saved ? parseFloat(saved) : 10000;
  });
  const [realBalance, setRealBalance] = useState(() => {
    const saved = localStorage.getItem('tradebot_real_balance');
    return saved ? parseFloat(saved) : 0.00;
  });
  const [trades, setTrades] = useState<Trade[]>(() => {
    const saved = localStorage.getItem('tradebot_trades');
    return saved ? JSON.parse(saved) : [];
  });
  const [bots, setBots] = useState<BotConfig[]>(() => {
    const saved = localStorage.getItem('tradebot_bots');
    return saved ? JSON.parse(saved) : [];
  });

  // --- Market & Chart Data ---
  const [symbol, setSymbol] = useState('R_100');
  const [marketData, setMarketData] = useState<MarketData[]>([]);

  // --- New Features State ---
  const [sessionLimits, setSessionLimits] = useState<SessionLimits>(() => {
     const saved = localStorage.getItem('tradebot_session_limits');
     return saved ? JSON.parse(saved) : { maxDailyLoss: 50, targetDailyProfit: 100, active: false };
  });
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // --- Refs ---
  const botStates = useRef<Record<string, BotRuntimeState>>({});
  const activeTradesRef = useRef<Trade[]>([]); 
  
  // Market Simulation Refs
  const currentPriceRef = useRef(1000);
  const trendRef = useRef(0); // Current trend direction (-1 to 1)
  const trendPhaseRef = useRef(0); // Counter for trend duration

  // --- Persist Effects ---
  useEffect(() => { localStorage.setItem('tradebot_account_type', accountType); }, [accountType]);
  useEffect(() => { localStorage.setItem('tradebot_trading_direction', tradingDirection); }, [tradingDirection]);
  useEffect(() => { localStorage.setItem('tradebot_sound_enabled', String(soundEnabled)); }, [soundEnabled]);
  useEffect(() => { localStorage.setItem('tradebot_language', language); }, [language]);
  useEffect(() => { localStorage.setItem('tradebot_show_signals', String(showSignals)); }, [showSignals]);
  useEffect(() => { localStorage.setItem('tradebot_demo_balance', demoBalance.toString()); }, [demoBalance]);
  useEffect(() => { localStorage.setItem('tradebot_real_balance', realBalance.toString()); }, [realBalance]);
  useEffect(() => { localStorage.setItem('tradebot_trades', JSON.stringify(trades)); }, [trades]);
  useEffect(() => { localStorage.setItem('tradebot_bots', JSON.stringify(bots)); }, [bots]);
  useEffect(() => { localStorage.setItem('tradebot_session_limits', JSON.stringify(sessionLimits)); }, [sessionLimits]);

  // --- Live Users Simulation ---
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveUsers(prev => {
        const change = Math.floor(Math.random() * 15) - 5; 
        return Math.max(1200, prev + change);
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // --- Helper: Add Notification ---
  const addNotification = (title: string, message: string, type: 'SUCCESS' | 'ERROR' | 'INFO' | 'WARNING' = 'INFO') => {
     const id = Math.random().toString(36).substr(2, 9);
     const newNotif = { id, title, message, type, timestamp: Date.now() };
     setNotifications(prev => [...prev, newNotif]);
     setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
     }, 1500); 
  };

  // --- Session Risk Logic Check ---
  const checkSessionLimits = () => {
    if (!sessionLimits.active) return;

    const startOfDay = new Date().setHours(0,0,0,0);
    const todayTrades = trades.filter(t => t.timestamp >= startOfDay && t.status !== 'OPEN');
    const profitToday = todayTrades.reduce((acc, t) => acc + (t.profit || 0), 0);

    // Stop if Max Loss Reached
    if (profitToday <= -sessionLimits.maxDailyLoss) {
        if (bots.some(b => b.active)) {
            setBots(prev => prev.map(b => ({ ...b, active: false })));
            addNotification("Stop Loss Triggered", `Session loss (-$${Math.abs(profitToday).toFixed(2)}) exceeded limit. All bots stopped.`, "ERROR");
            if (soundEnabled) playLossSound();
        }
    } 
    // Stop if Target Profit Reached
    else if (profitToday >= sessionLimits.targetDailyProfit) {
        if (bots.some(b => b.active)) {
             setBots(prev => prev.map(b => ({ ...b, active: false })));
             addNotification("Target Reached!", `Daily profit target (+$${profitToday.toFixed(2)}) hit! All bots stopped to secure gains.`, "SUCCESS");
             if (soundEnabled) playWinSound();
        }
    }
  };

  useEffect(() => {
      checkSessionLimits();
  }, [trades]);

  // --- Data Simulation (OHLC + Indicators) ---
  useEffect(() => {
    // Re-initialize price on symbol change to avoid massive jumps
    currentPriceRef.current = 1000;
    
    // Generate Realistic Initial History
    const generateInitialData = () => {
      let price = currentPriceRef.current;
      const data: MarketData[] = [];
      const now = Date.now();
      
      // Use the same physics logic for history as live data
      const volatility = 0.0008; // Base volatility for history
      
      for (let i = 0; i < 200; i++) {
        const drift = 0; // Neutral drift for initialization
        const shock = randn_bm(); // Gaussian noise
        const change = price * (drift + (volatility * shock));
        price = price + change;
        
        const time = now - (200 - i) * TICK_RATE_MS;
        const wickVol = volatility * 1.5;
        const wick = price * wickVol * Math.abs(randn_bm());
        
        data.push({ 
          time: new Date(time).toLocaleTimeString(),
          timestamp: time, 
          price: price,
          open: price - change,
          high: Math.max(price, price - change) + wick,
          low: Math.min(price, price - change) - wick,
          rsi: 50
        });
      }
      return data;
    };
    
    let currentData = generateInitialData();
    // Pre-calculate initial bollinger for smooth start
    const prices = getPrices(currentData);
    const bollinger = calculateBollingerBands(prices);
    currentData[currentData.length-1].bollinger = bollinger;
    setMarketData(currentData);
    currentPriceRef.current = currentData[currentData.length-1].price;

    const interval = setInterval(() => {
      setMarketData(prev => {
        // --- REALISTIC TREND SIMULATION ENGINE ---
        // Change trend phase randomly (Regime Switching)
        if (trendPhaseRef.current <= 0) {
            trendPhaseRef.current = Math.floor(Math.random() * 20) + 10; // New trend every 10-30 seconds
            
            // Bias towards trend continuation but allow reversal
            const rand = Math.random();
            if (rand < 0.45) trendRef.current = 1; // Uptrend
            else if (rand < 0.90) trendRef.current = -1; // Downtrend
            else trendRef.current = 0; // Consolidation
        }
        trendPhaseRef.current--;

        // Geometric Brownian Motion Parameters
        const volatility = 0.0004; // 0.04% volatility per second (Typical for Volatility Indices)
        
        // Drift component (Trend)
        // If trend is 1, drift is positive. If -1, negative.
        // We add some randomness to drift intensity too.
        const driftIntensity = 0.0002;
        const drift = (trendRef.current * driftIntensity);

        // Shock component (Random Walk)
        // Using Box-Muller for Normal Distribution (Bell Curve)
        const shock = randn_bm(); 
        
        // Calculate Price Change: Price * (Drift + Volatility * Shock)
        // This ensures percentage-based moves, realistic for financial assets
        const lastPrice = currentPriceRef.current;
        const change = lastPrice * (drift + (volatility * shock));
        
        const newPrice = lastPrice + change;
        currentPriceRef.current = newPrice;

        const now = Date.now();
        const open = prev[prev.length-1].price;
        
        // Realistic Wicks
        // Wicks are usually larger when volatility is high (large body)
        const bodySize = Math.abs(newPrice - open);
        const wickSize = bodySize * Math.random() * 0.5; // Wick is proportional to body
        
        const high = Math.max(open, newPrice) + wickSize;
        const low = Math.min(open, newPrice) - wickSize;
        
        const newDataPoint = { 
            time: new Date(now).toLocaleTimeString(),
            timestamp: now, 
            price: newPrice,
            open, high, low,
            rsi: 0 // Will be calculated in indicators
        };
        
        // Keep buffer size manageable but enough for indicators
        const rawNewData = [...prev.slice(-199), newDataPoint];
        return rawNewData;
      });
    }, TICK_RATE_MS);

    return () => clearInterval(interval);
  }, [symbol]);

  useEffect(() => { activeTradesRef.current = trades.filter(t => t.status === 'OPEN'); }, [trades]);

  // --- Bot Execution Engine ---
  useEffect(() => {
    if (marketData.length < 55) return; // Need enough history for EMA50

    if (sessionLimits.active) {
        const startOfDay = new Date().setHours(0,0,0,0);
        const profitToday = trades.filter(t => t.timestamp >= startOfDay && t.status !== 'OPEN').reduce((acc, t) => acc + (t.profit || 0), 0);
        if (profitToday <= -sessionLimits.maxDailyLoss || profitToday >= sessionLimits.targetDailyProfit) return;
    }

    const prices = getPrices(marketData);
    const now = Date.now();
    
    // Indicators
    const trend = analyzeTrend(prices);
    const ema9 = calculateEMA(prices, 9);
    const ema21 = calculateEMA(prices, 21);
    
    const currentEma9 = ema9[ema9.length - 1];
    const currentEma21 = ema21[ema21.length - 1];
    const prevEma9 = ema9[ema9.length - 2];
    const prevEma21 = ema21[ema21.length - 2];

    const { high: high20, low: low20 } = getHighLow(prices, 20);
    const currentPrice = prices[prices.length - 1];
    
    // Digits
    const lastDigit = parseInt(currentPrice.toFixed(0).slice(-1));
    const recentDigits = prices.slice(-10).map(p => parseInt(p.toFixed(0).slice(-1)));
    const lastThreeDigits = recentDigits.slice(-3);

    bots.forEach(bot => {
      if (!bot.active) return;
      
      if (!botStates.current[bot.id]) {
        botStates.current[bot.id] = { 
            currentStake: bot.parameters.stake, 
            losses: 0, 
            lastTradeTime: 0,
            sessionProfit: 0 
        };
      }
      const botState = botStates.current[bot.id];
      const hasOpenTrade = activeTradesRef.current.some(t => t.botId === bot.id);
      
      // Enforce cooldown to prevent double-firing on same signal
      if (now - botState.lastTradeTime < 2000) return; 

      const canTrade = (type: TradeType) => {
        if (tradingDirection === 'BOTH') return true;
        if (tradingDirection === 'CALL_ONLY' && type === TradeType.CALL) return true;
        if (tradingDirection === 'PUT_ONLY' && type === TradeType.PUT) return true;
        if ([TradeType.DIGIT_DIFF, TradeType.DIGIT_MATCH, TradeType.DIGIT_OVER, TradeType.DIGIT_UNDER, TradeType.DIGIT_EVEN, TradeType.DIGIT_ODD].includes(type)) return true;
        return false;
      };

      if (bot.strategy === 'IMPORTED') {
         // IMPORTED / AI OPTIMIZED STRATEGY LOGIC
         // This simulates an intelligent "Hybrid" bot that adapts based on the "configured" import
         if (hasOpenTrade) return;

         // Determine logic based on name or basic config
         // If it's a digit bot, use smart digit logic
         // If it's a trend bot, use smart trend logic

         const isDigitBot = bot.tradeType && bot.tradeType.startsWith('DIGIT');
         
         if (isDigitBot) {
             let type = bot.tradeType || TradeType.DIGIT_DIFF;
             let shouldTrade = false;
             const prediction = bot.prediction || 0;

             if (type === TradeType.DIGIT_DIFF) {
                 if (lastDigit !== prediction) shouldTrade = true;
             } else if (type === TradeType.DIGIT_UNDER) {
                 if (lastDigit > (prediction || 5)) shouldTrade = true; // Wait for high to buy low
             } else if (type === TradeType.DIGIT_OVER) {
                 if (lastDigit < (prediction || 4)) shouldTrade = true; // Wait for low to buy high
             } else {
                 // Default to trend following match
                 if (trend === 'BULLISH' && lastDigit % 2 === 0) shouldTrade = true;
             }

             if (shouldTrade && canTrade(type)) {
                handleTrade(botState.currentStake, type, 1, bot.id, prediction);
                botState.lastTradeTime = now;
             }
         } else {
             // Smart Trend Logic (Generic Imported)
             const macd = calculateMACD(prices);
             const rsi = calculateRSI(prices);
             
             // Conservative Entry: Trend Match + MACD Confirm
             if (trend === 'BULLISH' && macd.histogram > 0 && rsi < 70) {
                 if (canTrade(TradeType.CALL)) {
                    handleTrade(botState.currentStake, TradeType.CALL, 5, bot.id);
                    botState.lastTradeTime = now;
                 }
             } else if (trend === 'BEARISH' && macd.histogram < 0 && rsi > 30) {
                 if (canTrade(TradeType.PUT)) {
                    handleTrade(botState.currentStake, TradeType.PUT, 5, bot.id);
                    botState.lastTradeTime = now;
                 }
             }
         }
         return;
      }

      if (bot.strategy === 'DIGIT') {
          if (hasOpenTrade) return;
          let type = bot.tradeType || TradeType.DIGIT_MATCH; 
          const prediction = bot.prediction ?? 0;
          const entryPoint = bot.parameters.entryPoint;
          
          let shouldTrade = false;

          if (bot.name === "Mad Riches") {
             const last2 = lastThreeDigits.slice(-2);
             if (last2.length === 2) {
                const isEven1 = last2[0] % 2 === 0;
                const isEven2 = last2[1] % 2 === 0;
                if (isEven1 && isEven2) {
                    type = TradeType.DIGIT_ODD;
                    shouldTrade = true;
                } else if (!isEven1 && !isEven2) {
                    type = TradeType.DIGIT_EVEN;
                    shouldTrade = true;
                }
             }
          }
          else if (bot.name === "The Oracle V1") {
             if (entryPoint !== undefined && lastDigit === entryPoint) {
                shouldTrade = true;
             }
          }
          else if (bot.name === "Smart Over 4") {
             if (lastDigit <= 4) {
                shouldTrade = true;
             }
          }
          else if (bot.name === "Under 6 Signal") {
             if (lastDigit === 9) {
                shouldTrade = true;
             }
          }
          else if (bot.name === "7 Stairs AI") {
             if (lastDigit >= 7) {
                shouldTrade = true;
             }
          }
          else if (bot.name === "Smart Under 6") {
             if (lastDigit === entryPoint) {
                 shouldTrade = true;
             }
          }
          else if (bot.name === "Even/Odd Professional") {
             const analysisTicks = bot.parameters.analysisTicks || 120;
             const threshold = bot.parameters.threshold || 55;
             const effectiveAnalysisTicks = Math.min(analysisTicks, prices.length);
             const lastDigits = prices.slice(-effectiveAnalysisTicks).map(p => parseInt(p.toFixed(0).slice(-1)));
             
             if (lastDigits.length >= 10) { 
                 const evens = lastDigits.filter(d => d % 2 === 0).length;
                 const evenPct = (evens / lastDigits.length) * 100;
                 const oddPct = 100 - evenPct;
                 
                 if (evenPct >= threshold) {
                     type = TradeType.DIGIT_EVEN;
                     shouldTrade = true;
                 } else if (oddPct >= threshold) {
                     type = TradeType.DIGIT_ODD;
                     shouldTrade = true;
                 }
             }
          }
          // Generic Logic for other digit bots
          else {
              if (type === TradeType.DIGIT_UNDER) {
                 if (lastDigit > prediction + 2) shouldTrade = true;
              } 
              else if (type === TradeType.DIGIT_OVER) {
                 if (lastDigit < prediction - 2) shouldTrade = true;
              }
              else if (type === TradeType.DIGIT_DIFF) {
                 // Very aggressive strategy, trades almost always unless digit matches
                 if (lastDigit !== prediction) shouldTrade = true; 
              }
              else if (type === TradeType.DIGIT_MATCH) {
                 if (lastDigit === prediction) shouldTrade = true;
              }
          }

          if (shouldTrade && canTrade(type)) {
            handleTrade(botState.currentStake, type, 1, bot.id, prediction);
            botState.lastTradeTime = now;
          }
          return;
      }

      // XML Trend Master Strategy
      else if (bot.strategy === 'XML_TREND') {
          if (hasOpenTrade) return;
          if (prices.length < 55) return; // Extra Safety check
          
          const ema20Arr = calculateEMA(prices, 20);
          const ema50Arr = calculateEMA(prices, 50);
          
          if (ema20Arr.length === 0 || ema50Arr.length === 0) return;

          const curEma20 = ema20Arr[ema20Arr.length - 1];
          const curEma50 = ema50Arr[ema50Arr.length - 1];

          const macd = calculateMACD(prices); 

          const rsiPeriod = 14;
          const curRsi = calculateRSI(prices, rsiPeriod);
          const prevPrices = prices.slice(0, -1);
          const prevRsi = calculateRSI(prevPrices, rsiPeriod);

          // Buy Logic from XML:
          // 1. Trend: Short MA (EMA20) > Long MA (EMA50)
          // 2. Momentum: MACD Line > MACD Signal AND MACD Line > 0
          // 3. RSI: RSI > 30 AND Prev RSI < 30 (Crossing Up from Oversold)
          const isTrendBuy = curEma20 > curEma50;
          const isMacdBuy = (macd.macd > macd.signal) && (macd.macd > 0);
          const isRsiBuy = (curRsi > 30) && (prevRsi < 30);

          if (isTrendBuy && isMacdBuy && isRsiBuy) {
              if (canTrade(TradeType.CALL)) {
                  handleTrade(botState.currentStake, TradeType.CALL, 5, bot.id);
                  botState.lastTradeTime = now;
              }
          }

          // Sell Logic from XML:
          // 1. Trend: Short MA (EMA20) < Long MA (EMA50)
          // 2. Momentum: MACD Line < MACD Signal AND MACD Line < 0
          // 3. RSI: RSI < 70 AND Prev RSI > 70 (Crossing Down from Overbought)
          const isTrendSell = curEma20 < curEma50;
          const isMacdSell = (macd.macd < macd.signal) && (macd.macd < 0);
          const isRsiSell = (curRsi < 70) && (prevRsi > 70);

          if (isTrendSell && isMacdSell && isRsiSell) {
               if (canTrade(TradeType.PUT)) {
                   handleTrade(botState.currentStake, TradeType.PUT, 5, bot.id);
                   botState.lastTradeTime = now;
               }
          }
          return;
      }

      const rsi = calculateRSI(prices, bot.parameters.rsiPeriod || 14);

      if (bot.strategy === 'RSI') {
        if (hasOpenTrade) return; 
        if (rsi <= (bot.parameters.oversold || 30)) {
          if (canTrade(TradeType.CALL)) {
             handleTrade(botState.currentStake, TradeType.CALL, 5, bot.id);
             botState.lastTradeTime = now;
          }
        } else if (rsi >= (bot.parameters.overbought || 70)) {
          if (canTrade(TradeType.PUT)) {
             handleTrade(botState.currentStake, TradeType.PUT, 5, bot.id);
             botState.lastTradeTime = now;
          }
        }
      } 
      else if (bot.strategy === 'MARTINGALE') {
         if (hasOpenTrade) return; 
         // Martingale follows trend
         let signal: TradeType | null = null;
         if (trend === 'BULLISH') signal = TradeType.CALL;
         else if (trend === 'BEARISH') signal = TradeType.PUT;
         
         if (signal && canTrade(signal)) {
             handleTrade(botState.currentStake, signal, 5, bot.id);
             botState.lastTradeTime = now;
         }
      }
      else if (bot.strategy === 'EMA_CROSSOVER') {
          if (hasOpenTrade) return;
          if (prevEma9 <= prevEma21 && currentEma9 > currentEma21) {
              if (canTrade(TradeType.CALL)) {
                 handleTrade(botState.currentStake, TradeType.CALL, 5, bot.id);
                 botState.lastTradeTime = now;
              }
          } 
          else if (prevEma9 >= prevEma21 && currentEma9 < currentEma21) {
              if (canTrade(TradeType.PUT)) {
                 handleTrade(botState.currentStake, TradeType.PUT, 5, bot.id);
                 botState.lastTradeTime = now;
              }
          }
      }
      else if (bot.strategy === 'BREAKOUT') {
          if (hasOpenTrade) return;
          if (currentPrice >= high20) {
              if (canTrade(TradeType.CALL)) {
                  handleTrade(botState.currentStake, TradeType.CALL, 5, bot.id);
                  botState.lastTradeTime = now;
              }
          }
          else if (currentPrice <= low20) {
              if (canTrade(TradeType.PUT)) {
                  handleTrade(botState.currentStake, TradeType.PUT, 5, bot.id);
                  botState.lastTradeTime = now;
              }
          }
      }
      else if (bot.strategy === 'VOLATILITY') {
          if (hasOpenTrade) return;
          if (rsi < 20) {
              if (canTrade(TradeType.CALL)) {
                  handleTrade(botState.currentStake, TradeType.CALL, 3, bot.id); 
                  botState.lastTradeTime = now;
              }
          } else if (rsi > 80) {
              if (canTrade(TradeType.PUT)) {
                  handleTrade(botState.currentStake, TradeType.PUT, 3, bot.id); 
                  botState.lastTradeTime = now;
              }
          }
      }
    });
  }, [marketData, bots, tradingDirection, sessionLimits]);

  // --- Handlers ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (soundEnabled) playClickSound();
    if(apiToken) {
        localStorage.setItem('tradebot_api_token', apiToken);
        setTimeout(() => setIsAuthenticated(true), MOCK_API_DELAY);
    }
  };

  const handleLogout = () => {
    if (soundEnabled) playClickSound();
    setIsAuthenticated(false);
    setApiToken('');
    localStorage.removeItem('tradebot_api_token');
  };

  const handleClearData = () => {
    if (soundEnabled) playClickSound();
    setTrades([]);
    setDemoBalance(10000);
    setRealBalance(0);
    setBots([]);
    localStorage.removeItem('tradebot_trades');
    localStorage.removeItem('tradebot_demo_balance');
    localStorage.removeItem('tradebot_real_balance');
    localStorage.removeItem('tradebot_bots');
    botStates.current = {};
    addNotification("Data Cleared", "All local data has been reset.", "INFO");
  };

  const handleResetSession = () => {
    if (soundEnabled) playClickSound();
    setTrades([]); 
    localStorage.removeItem('tradebot_trades');
    setBots(prev => prev.map(b => ({ ...b, performance: 0 }))); 
    botStates.current = {}; 
    addNotification("Session Reset", "Session stats and trade history cleared.", "SUCCESS");
  };
  
  const handleResetBot = (id: string) => {
    if (soundEnabled) playClickSound();
    
    // Reset runtime state
    if (botStates.current[id]) {
        botStates.current[id] = { 
            currentStake: 1.0, 
            losses: 0, 
            lastTradeTime: 0,
            sessionProfit: 0 
        };
    }
    
    // Reset bot config performance
    setBots(prev => prev.map(b => b.id === id ? { ...b, performance: 0 } : b));
    
    // Remove trades associated with this bot to clear stats
    setTrades(prev => prev.filter(t => t.botId !== id));

    addNotification("Bot Reset", "Bot statistics and trade history have been reset.", "SUCCESS");
  };

  const getCurrentBalance = () => accountType === 'DEMO' ? demoBalance : realBalance;

  const handleTrade = (amount: number, type: TradeType, duration: number, botId?: string, prediction?: number) => {
    if (!marketData || marketData.length === 0) return;
      
    const currentBal = getCurrentBalance();
    
    if (sessionLimits.active) {
       const startOfDay = new Date().setHours(0,0,0,0);
       const profitToday = trades.filter(t => t.timestamp >= startOfDay && t.status !== 'OPEN').reduce((acc, t) => acc + (t.profit || 0), 0);
       if (profitToday <= -sessionLimits.maxDailyLoss || profitToday >= sessionLimits.targetDailyProfit) {
          if(!botId) addNotification("Trade Rejected", "Session risk limits reached.", "WARNING");
          return;
       }
    }

    if (currentBal < amount) {
      if (!botId) alert(`Insufficient ${accountType} balance`);
      if (botId) handleStopBot(botId);
      return;
    }

    if (soundEnabled) playEntrySound();

    if (accountType === 'DEMO') {
      setDemoBalance(prev => prev - amount);
    } else {
      setRealBalance(prev => prev - amount);
    }
    
    const newTrade: Trade = {
      id: Math.random().toString(36).substr(2, 9),
      botId,
      symbol,
      amount,
      type,
      entryPrice: marketData[marketData.length - 1].price,
      timestamp: Date.now(),
      duration: duration,
      status: 'OPEN',
      accountType,
      prediction
    };
    
    setTrades(prev => [...prev, newTrade]);

    setTimeout(() => {
      let isWin = false;
      let resultDigit = undefined;

      if (type.startsWith('DIGIT')) {
          resultDigit = Math.floor(Math.random() * 10);
          
          if (type === TradeType.DIGIT_MATCH) isWin = resultDigit === prediction;
          else if (type === TradeType.DIGIT_DIFF) isWin = resultDigit !== prediction;
          else if (type === TradeType.DIGIT_OVER) isWin = resultDigit > (prediction ?? -1);
          else if (type === TradeType.DIGIT_UNDER) isWin = resultDigit < (prediction ?? 10);
          else if (type === TradeType.DIGIT_EVEN) isWin = resultDigit % 2 === 0;
          else if (type === TradeType.DIGIT_ODD) isWin = resultDigit % 2 !== 0;
          
      } else {
          isWin = Math.random() > 0.45; 
      }

      const profit = isWin ? amount * 0.95 : -amount;
      const status = isWin ? 'WON' : 'LOST';
      
      const movement = Math.random() * 0.5 + 0.1;
      let exitPrice = newTrade.entryPrice;
      
      if (!type.startsWith('DIGIT')) {
          if (isWin) {
              if (type === TradeType.CALL) exitPrice += movement;
              else exitPrice -= movement;
          } else {
              if (type === TradeType.CALL) exitPrice -= movement;
              else exitPrice += movement;
          }
      }

      setTrades(prevTrades => {
         return prevTrades.map(t => {
            if (t.id === newTrade.id) {
               return {
                  ...t,
                  status,
                  exitPrice,
                  profit,
                  resultDigit
               };
            }
            return t;
         });
      });

      if (isWin) {
         if (accountType === 'DEMO') setDemoBalance(b => b + amount + (amount * 0.95));
         else setRealBalance(b => b + amount + (amount * 0.95));
         addNotification("Trade Won", `+${(amount * 0.95).toFixed(2)} USD (${symbol})`, "SUCCESS");
         if (soundEnabled) playWinSound();
      } else {
         addNotification("Trade Lost", `-${amount.toFixed(2)} USD (${symbol})`, "ERROR");
         if (soundEnabled) playLossSound();
      }

      if (botId && botStates.current[botId]) {
         const state = botStates.current[botId];
         const bot = bots.find(b => b.id === botId);

         const tradeProfit = isWin ? amount * 0.95 : -amount;
         state.sessionProfit = (state.sessionProfit || 0) + tradeProfit;

         if (bot) {
             if (bot.parameters.takeProfit && state.sessionProfit >= bot.parameters.takeProfit) {
                 handleStopBot(botId);
                 addNotification("Take Profit", `${bot.name} target reached (+$${state.sessionProfit.toFixed(2)})`, "SUCCESS");
                 if (soundEnabled) playWinSound();
             } 
             else if (bot.parameters.stopLoss && state.sessionProfit <= -Math.abs(bot.parameters.stopLoss)) {
                 handleStopBot(botId);
                 addNotification("Stop Loss", `${bot.name} limit reached (-$${Math.abs(state.sessionProfit).toFixed(2)})`, "WARNING");
                 if (soundEnabled) playLossSound();
             }
         }
         
         if (isWin) {
            state.losses = 0;
            state.currentStake = bot?.parameters.stake || 1;
         } else {
            state.losses++;
            if (bot?.parameters.multiplier && bot.parameters.multiplier > 1) {
                state.currentStake = state.currentStake * bot.parameters.multiplier;
            } else if (bot?.strategy === 'MARTINGALE') {
                state.currentStake = state.currentStake * 2;
            }
         }
         
         setBots(currentBots => currentBots.map(b => {
            if (b.id === botId) {
                const currentPerf = b.performance || 0;
                const perfChange = (profit / (b.parameters.stake || 1) * 10);
                return { ...b, performance: currentPerf + perfChange }; 
            }
            return b;
         }));
      }

    }, duration * 1000);
  };

  const handleStartBot = (config: Omit<BotConfig, 'id' | 'active' | 'performance'>) => {
    if (soundEnabled) playClickSound();
    
    if ('id' in config) {
        const existingId = (config as any).id;
        if (!botStates.current[existingId] || !bots.find(b => b.id === existingId)?.active) {
            botStates.current[existingId] = { 
                currentStake: (config as any).parameters.stake || 1, 
                losses: 0, 
                lastTradeTime: 0,
                sessionProfit: 0 
            };
        }
        setBots(prev => prev.map(b => b.id === existingId ? { ...b, active: true } : b));
        addNotification("Bot Started", `${config.name} is now active`, "INFO");
    } else {
        const newBot: BotConfig = {
          ...config,
          id: Math.random().toString(36).substr(2, 9),
          active: false, 
          performance: 0
        };
        setBots(prev => [...prev, newBot]);
        addNotification("Bot Added", `${config.name} added. Select 'Start' to activate.`, "INFO");
    }
  };

  const handleStopBot = (id: string) => {
    if (soundEnabled) playClickSound();
    setBots(prev => prev.map(b => b.id === id ? { ...b, active: false } : b));
    addNotification("Bot Stopped", "Bot operation halted", "WARNING");
  };
  
  const handleUpdateBot = (id: string, updates: Partial<BotConfig>) => {
    if (soundEnabled) playClickSound();
    setBots(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    addNotification("Bot Updated", "Configuration saved", "SUCCESS");
  };

  const handleDeleteBot = (id: string) => {
    if (soundEnabled) playClickSound();
    setBots(prev => prev.filter(b => b.id !== id));
    if (botStates.current[id]) {
        delete botStates.current[id];
    }
  };

  const handleNav = (view: ViewState) => {
      if(soundEnabled) playClickSound();
      setCurrentView(view);
  };

  const toggleLanguage = () => {
    if (soundEnabled) playClickSound();
    setLanguage(prev => prev === 'EN' ? 'PT' : 'EN');
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#050b14] to-black text-slate-200 flex flex-col font-sans selection:bg-neon-blue/30 relative overflow-hidden">
      
      {/* Global Texture Overlay */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none fixed"></div>

      {/* Global Notifications */}
      <div className="fixed top-16 right-4 z-50 flex flex-col space-y-2 pointer-events-none">
        {notifications.map(n => (
          <div key={n.id} className={`pointer-events-auto min-w-[180px] max-w-[240px] bg-slate-950/80 backdrop-blur-md border p-2 rounded-lg animate-slide-left transition-all duration-300 ${
            n.type === 'SUCCESS' ? 'border-neon-green shadow-[0_0_20px_#0aff60] text-neon-green' : 
            n.type === 'ERROR' ? 'border-rose-500 shadow-[0_0_20px_#f43f5e] text-rose-500' :
            n.type === 'WARNING' ? 'border-amber-500 shadow-[0_0_20px_#fbbf24] text-amber-400' :
            'border-neon-blue shadow-[0_0_20px_#00f3ff] text-neon-blue'
          }`}>
             <div className="flex items-center justify-between">
                 <h4 className="text-xs font-black uppercase tracking-wider">{n.title}</h4>
             </div>
             <p className="text-[10px] font-bold text-white/90 mt-0.5 leading-tight drop-shadow-md">{n.message}</p>
          </div>
        ))}
      </div>

      {/* Top Header */}
      <header className="flex-shrink-0 h-16 bg-slate-950/80 backdrop-blur-lg border-b border-white/5 flex justify-between items-center px-4 lg:px-6 z-30 sticky top-0 shadow-glow-blue relative overflow-hidden">
         <div className="flex items-center space-x-3 group">
           <div className="w-8 h-8 lg:w-10 lg:h-10 relative flex items-center justify-center">
             <div className="absolute inset-0 bg-neon-blue opacity-20 blur-lg rounded-full animate-pulse"></div>
             <svg className="w-8 h-8 lg:w-10 lg:h-10 text-neon-blue filter drop-shadow-[0_0_8px_#00f3ff] animate-float" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
               <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
               <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
               <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
               <circle cx="12" cy="12" r="3" className="fill-neon-purple animate-pulse"/>
             </svg>
           </div>
           <div className="flex flex-col leading-none">
             <span className="text-lg lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-white drop-shadow-[0_0_10px_rgba(0,243,255,0.8)] tracking-tight">TradeBot</span>
             <span className="text-[8px] lg:text-[10px] font-bold text-neon-purple tracking-[0.3em] uppercase drop-shadow-[0_0_5px_rgba(188,19,254,0.8)] pl-0.5">Nexus</span>
           </div>
           
           <div className="hidden md:flex items-center bg-slate-900/80 backdrop-blur-sm border border-neon-green/30 rounded-full px-3 py-1 space-x-2 shadow-[0_0_10px_rgba(10,255,96,0.1)] ml-6 hover:border-neon-green/60 transition-all cursor-default group/users">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green shadow-glow-green"></span>
              </span>
              <span className="text-[10px] font-medium text-slate-300 group-hover/users:text-white transition-colors">
                <span className="font-bold text-neon-green">{liveUsers.toLocaleString()}</span> Online
              </span>
           </div>
         </div>
         
         <div className="flex items-center space-x-2 lg:space-x-6">
             <button 
               onClick={toggleLanguage}
               className="relative w-8 h-8 rounded-full flex items-center justify-center transition-all hover:bg-slate-800 border border-white/10 hover:border-neon-blue/50 group shadow-lg hidden sm:flex"
             >
                <span className="text-lg filter group-hover:drop-shadow-[0_0_5px_#00f3ff] transition-all">{language === 'EN' ? '🇺🇸' : '🇧🇷'}</span>
             </button>

             <button 
               onClick={() => setSoundEnabled(!soundEnabled)}
               className={`w-8 h-8 rounded-full flex items-center justify-center transition-all border ${soundEnabled ? 'bg-neon-blue/10 text-neon-blue border-neon-blue/50 shadow-glow-blue' : 'bg-slate-800 text-slate-500 border-slate-700 hover:border-slate-500'}`}
             >
                {soundEnabled ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                )}
             </button>

            <div className="flex bg-slate-900/80 rounded-lg p-1 border border-white/10 shadow-inner relative overflow-hidden">
               <div className={`absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] animate-shimmer pointer-events-none`}></div>
               <button 
                 onClick={() => { setAccountType('DEMO'); if(soundEnabled) playClickSound(); }}
                 className={`px-3 lg:px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${accountType === 'DEMO' ? 'bg-slate-700 text-white shadow-lg scale-105' : 'text-slate-500 hover:text-slate-300'}`}
               >
                 DEMO
               </button>
               <button 
                 onClick={() => { setAccountType('REAL'); if(soundEnabled) playClickSound(); }}
                 className={`px-3 lg:px-4 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${accountType === 'REAL' ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-glow-green scale-105' : 'text-slate-500 hover:text-slate-300'}`}
               >
                 REAL
               </button>
            </div>

            <div className="flex flex-col items-end min-w-[80px] lg:min-w-[110px]">
              <span className="text-[8px] lg:text-[9px] text-slate-500 uppercase tracking-widest font-bold mb-0.5">{accountType === 'DEMO' ? t.demoFunds : t.realFunds}</span>
              <span className={`text-sm lg:text-lg font-black font-mono tracking-tight leading-none ${accountType === 'REAL' ? 'text-neon-green drop-shadow-[0_0_8px_rgba(10,255,96,0.5)]' : 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.3)]'}`}>
                ${getCurrentBalance().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            
            <button 
              onClick={() => handleNav('settings')}
              className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 items-center justify-center border border-slate-700 transition-all hover:scale-105 hidden sm:flex"
            >
               <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </button>
         </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow overflow-y-auto custom-scrollbar p-3 lg:p-6 relative z-10 pb-20 lg:pb-6">
        {isAuthenticated ? (
          <>
            {/* Session Risk Manager - Global View */}
            <div className="max-w-7xl mx-auto w-full mb-6 animate-fade-in">
                <div className="bg-slate-800/80 backdrop-blur-lg rounded-xl border border-white/10 p-3 flex flex-col md:flex-row items-center justify-between space-y-3 md:space-y-0 px-5 shadow-lg hover:shadow-glow-blue/10 transition-shadow">
                    <div className="flex items-center space-x-3 w-full md:w-auto">
                        <div className="p-1.5 bg-amber-500/10 rounded-lg">
                            <svg className="w-5 h-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        </div>
                        <span className="text-xs font-bold text-white uppercase tracking-wider">{t.sessionRiskManager}</span>
                    </div>
                    
                    <div className="flex flex-wrap items-center justify-center gap-3 w-full md:w-auto">
                        <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase">{t.maxLoss}</span>
                            <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-rose-500 font-bold">-$</span>
                                <input 
                                    type="number" 
                                    value={sessionLimits.maxDailyLoss}
                                    onChange={(e) => setSessionLimits({...sessionLimits, maxDailyLoss: parseFloat(e.target.value)})}
                                    className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 pl-6 py-1.5 text-xs text-white focus:border-rose-500 outline-none shadow-inner"
                                />
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase">{t.target}</span>
                            <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-neon-green font-bold">+$</span>
                                <input 
                                    type="number" 
                                    value={sessionLimits.targetDailyProfit}
                                    onChange={(e) => setSessionLimits({...sessionLimits, targetDailyProfit: parseFloat(e.target.value)})}
                                    className="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 pl-6 py-1.5 text-xs text-white focus:border-neon-green outline-none shadow-inner"
                                />
                            </div>
                        </div>
                        
                        <button 
                            onClick={() => setSessionLimits({...sessionLimits, active: !sessionLimits.active})}
                            className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all ${sessionLimits.active ? 'bg-neon-green/20 text-neon-green border border-neon-green/50 shadow-glow-green' : 'bg-slate-700 text-slate-400 hover:bg-slate-600'}`}
                        >
                            {sessionLimits.active ? t.armed : t.off}
                        </button>
                    </div>
                </div>
            </div>

            {currentView === 'dashboard' && (
              <Dashboard 
                balance={getCurrentBalance()}
                trades={trades}
                marketData={marketData}
                onTrade={(amt, type, dur, botId) => handleTrade(amt, type, dur, botId)}
                onNavigate={handleNav}
                accountType={accountType}
                bots={bots}
                onStopBot={handleStopBot}
                onStartBot={handleStartBot}
                onUpdateBot={handleUpdateBot}
                onResetSession={handleResetSession}
                onResetBot={handleResetBot}
                tradingDirection={tradingDirection}
                setTradingDirection={setTradingDirection}
                language={language}
                showSignals={showSignals}
                toggleSignals={() => setShowSignals(!showSignals)}
              />
            )}
            {currentView === 'bots' && (
              <BotManager 
                 bots={bots} 
                 onStartBot={handleStartBot}
                 onStopBot={handleStopBot}
                 onDeleteBot={handleDeleteBot}
                 language={language}
              />
            )}
            {currentView === 'trading' && (
              <TradingView 
                symbol={symbol}
                setSymbol={setSymbol}
                onTrade={(amt, type, dur, pred) => handleTrade(amt, type, dur, undefined, pred)}
                currentPrice={marketData.length > 0 ? marketData[marketData.length - 1].price : 0}
                marketData={marketData}
                language={language}
                trades={trades}
              />
            )}
            {currentView === 'chat' && (
                <Chat language={language} soundEnabled={soundEnabled} />
            )}
            {currentView === 'history' && (
               <History trades={trades} language={language} />
            )}
            {currentView === 'settings' && (
               <Settings 
                 apiToken={apiToken} 
                 onLogout={handleLogout} 
                 onClearData={handleClearData}
                 language={language}
               />
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] animate-fade-in relative z-10 pt-4 lg:pt-10 px-4">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-900/10 to-transparent pointer-events-none"></div>
              
              <HeroSection />

              <div className="bg-slate-900/80 backdrop-blur-xl p-6 lg:p-10 rounded-3xl border border-slate-700 shadow-2xl max-w-md w-full relative overflow-hidden group hover:border-neon-blue/50 transition-all duration-500">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-blue to-purple-600"></div>
                 <div className="absolute -right-20 -top-20 w-40 h-40 bg-neon-blue/20 blur-3xl rounded-full pointer-events-none"></div>
                 
                 <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-glow-blue border border-slate-700 group-hover:scale-110 transition-transform duration-500 group-hover:border-neon-blue/30">
                        <svg className="w-10 h-10 text-neon-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight mb-2">{t.loginTitle}</h1>
                    <p className="text-slate-400 text-sm font-medium">{t.loginSubtitle}</p>
                 </div>
                 
                 <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{t.tokenPlaceholder}</label>
                       <input 
                         type="password" 
                         value={apiToken}
                         onChange={(e) => setApiToken(e.target.value)}
                         className="w-full bg-slate-950 border border-slate-700 rounded-xl px-5 py-4 text-white focus:ring-2 focus:ring-neon-blue focus:border-transparent outline-none transition-all shadow-inner font-mono text-sm"
                         placeholder="Paste your API token here"
                         required
                       />
                    </div>
                    
                    <button 
                      type="submit" 
                      className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-blue-900/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] uppercase tracking-wider text-sm flex items-center justify-center space-x-2 relative overflow-hidden"
                    >
                       <span className="relative z-10">{t.connectTerminal}</span>
                       <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                    </button>
                 </form>
                 
                 <div className="mt-8 pt-6 border-t border-slate-800 text-center">
                    <div className="flex items-center justify-center space-x-2 text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                       <svg className="w-3 h-3 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                       <span>{t.secureEncryption}</span>
                    </div>
                 </div>
              </div>
          </div>
        )}
      </main>

      {/* Navigation Bar */}
      {isAuthenticated && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-full px-6 py-3 shadow-2xl z-40 hidden lg:flex items-center space-x-8">
            {navItems.map(item => (
               <button
                 key={item.id}
                 onClick={() => { handleNav(item.id as ViewState); }}
                 className={`flex items-center space-x-2 transition-all group ${currentView === item.id ? 'text-neon-blue scale-110' : 'text-slate-500 hover:text-white'}`}
               >
                  <div className={`p-2 rounded-full transition-colors ${currentView === item.id ? 'bg-neon-blue/10 shadow-glow-blue' : 'bg-transparent group-hover:bg-slate-800'}`}>
                     <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                     </svg>
                  </div>
                  {currentView === item.id && (
                     <span className="text-xs font-bold uppercase tracking-wider animate-fade-in">{item.label}</span>
                  )}
               </button>
            ))}
        </nav>
      )}

      {/* Mobile Nav */}
      {isAuthenticated && (
        <nav className="fixed bottom-0 left-0 w-full bg-slate-900 border-t border-slate-800 p-2 z-40 lg:hidden grid grid-cols-5 gap-1 pb-safe">
            {navItems.map(item => (
               <button
                 key={item.id}
                 onClick={() => { handleNav(item.id as ViewState); }}
                 className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${currentView === item.id ? 'text-neon-blue bg-slate-800' : 'text-slate-500 hover:text-white'}`}
               >
                  <svg className="w-6 h-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  <span className="text-[9px] font-bold uppercase">{item.label}</span>
               </button>
            ))}
        </nav>
      )}

      <Footer onNavigate={handleNav} language={language} />
    </div>
  );
}

export default App;