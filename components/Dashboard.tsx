import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Trade, TradeType, MarketData, AccountType, BotConfig, TradingDirection, SessionLimits, Language, SignalStatus } from '../types';
import { calculateRSI, calculateMACD, analyzeTrend, getPrices, calculateEMA, calculateStochastic, calculateATR, calculatePivotPoints, calculateBollingerBands } from '../utils/technicalAnalysis';
import { TRANSLATIONS } from '../utils/translations';
import { MarketChart } from './MarketChart';

interface DashboardProps {
  balance: number;
  trades: Trade[];
  marketData: MarketData[];
  onTrade: (amount: number, type: TradeType, duration: number, botId?: string) => void;
  onNavigate: (view: any) => void;
  accountType: AccountType;
  bots?: BotConfig[];
  onStopBot?: (id: string) => void;
  onStartBot?: (config: any) => void;
  onUpdateBot?: (id: string, updates: Partial<BotConfig>) => void;
  onResetSession?: () => void;
  onResetBot?: (id: string) => void;
  tradingDirection?: TradingDirection;
  setTradingDirection?: (d: TradingDirection) => void;
  language?: Language;
  showSignals?: boolean;
  toggleSignals?: () => void;
}

const IndicatorTile: React.FC<{ 
  title: string; 
  value: string | number; 
  status: string; 
  detail?: string; 
  gaugeValue?: number; // 0-100 for visual bar
  isNeutral?: boolean;
}> = ({ title, value, status, detail, gaugeValue, isNeutral }) => {
  let statusColor = "text-slate-400";
  let borderColor = "border-white/5";
  let bgGradient = "from-slate-800/50 to-slate-900/50";
  let barColor = "bg-slate-600";

  if (['BULLISH', 'OVERSOLD', 'BUY'].includes(status)) {
    statusColor = "text-neon-green drop-shadow-[0_0_5px_#0aff60]";
    borderColor = "border-neon-green/30 shadow-[0_0_10px_rgba(10,255,96,0.1)]";
    bgGradient = "from-neon-green/10 to-slate-900/80";
    barColor = "bg-neon-green shadow-glow-green";
  }
  if (['BEARISH', 'OVERBOUGHT', 'SELL'].includes(status)) {
    statusColor = "text-rose-400 drop-shadow-[0_0_5px_#f43f5e]";
    borderColor = "border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.1)]";
    bgGradient = "from-rose-900/10 to-slate-900/80";
    barColor = "bg-rose-500 shadow-[0_0_10px_#f43f5e]";
  }

  return (
    <div className={`bg-gradient-to-br ${bgGradient} backdrop-blur-xl p-3 rounded-xl border ${borderColor} flex flex-col justify-between shadow-lg relative overflow-hidden group transition-all hover:scale-[1.02] duration-300 hover:shadow-glow-blue/10 h-full`}>
      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-10 transition-opacity"></div>
      <div className="flex justify-between items-start mb-1 z-10">
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{title}</span>
        <div className={`w-1.5 h-1.5 rounded-full ${status === 'NEUTRAL' ? 'bg-slate-600' : ['BULLISH','OVERSOLD','BUY'].includes(status) ? 'bg-neon-green shadow-glow-green animate-pulse' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] animate-pulse'}`}></div>
      </div>
      <div className="z-10">
        <div className={`text-lg font-black font-mono ${statusColor} transition-transform origin-left`}>{value}</div>
        {detail && <div className="text-[8px] text-slate-500 mt-0.5 font-bold tracking-tight uppercase">{detail}</div>}
      </div>
      
      {/* Gauge Background */}
      {gaugeValue !== undefined && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-800/50">
           <div 
             className={`h-full ${barColor} transition-all duration-700 ease-out`} 
             style={{ width: `${gaugeValue}%` }}
           ></div>
        </div>
      )}
    </div>
  );
};

const ActiveBotCard: React.FC<{ 
  bot: BotConfig; 
  stats: { wins: number; losses: number; total: number; profit: number };
  onStop?: (id: string) => void; 
  onStart?: (config: any) => void; 
  onUpdate?: (id: string, u: any) => void; 
  onReset?: (id: string) => void; 
  language: Language 
}> = ({ bot, stats, onStop, onStart, onUpdate, onReset, language }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [stake, setStake] = useState(bot.parameters.stake);
  const [multiplier, setMultiplier] = useState(bot.parameters.multiplier || 5);
  const t = TRANSLATIONS[language];

  const handleSave = () => {
    if (onUpdate) {
      const updatedParams = { ...bot.parameters, stake };
      if (bot.strategy === 'MARTINGALE' || bot.strategy === 'DIGIT') {
        updatedParams.multiplier = multiplier;
      }
      onUpdate(bot.id, { parameters: updatedParams });
    }
    setIsEditing(false);
  };

  const isActive = bot.active;
  const cardBorder = isActive ? 'border-neon-blue/50 shadow-glow-blue' : 'border-white/10 hover:border-slate-500';
  const statusColor = isActive ? 'text-neon-green' : 'text-amber-500';
  const statusDot = isActive ? 'bg-neon-green animate-pulse shadow-glow-green' : 'bg-amber-500';

  return (
    <div className={`bg-slate-900/80 backdrop-blur-xl rounded-xl border ${cardBorder} p-4 relative overflow-hidden group transition-all duration-300 hover:-translate-y-1 hover:shadow-glow-blue/20 h-full flex flex-col justify-between`}>
       {isActive && (
         <>
            <div className="absolute top-0 left-0 w-1 h-full bg-neon-blue shadow-[0_0_15px_#00f3ff]"></div>
            <div className="absolute right-0 top-0 w-48 h-48 bg-neon-blue/10 blur-3xl rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-200%] group-hover:animate-shimmer pointer-events-none"></div>
         </>
       )}

       <div className="flex justify-between items-start relative z-10">
          <div className="flex items-center space-x-3">
             <div className={`p-2 rounded-lg border shadow-lg transition-colors ${isActive ? 'bg-slate-900 border-neon-blue/30 text-neon-blue shadow-glow-blue' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>
               <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
             </div>
             <div>
                <h4 className={`font-bold text-sm leading-tight drop-shadow-md ${isActive ? 'text-white' : 'text-slate-300'}`}>{bot.name}</h4>
                <div className="flex items-center space-x-2 mt-1">
                   <span className="text-[9px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 uppercase tracking-widest font-bold">{bot.strategy}</span>
                   <span className={`flex items-center text-[9px] font-bold tracking-wide ${statusColor}`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${statusDot}`}></span>
                      {isActive ? t.running : t.stopped}
                   </span>
                </div>
             </div>
          </div>
          
          <div className="text-right">
             <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wide">{t.performance}</div>
             <div className={`font-mono font-black text-sm ${!bot.performance || bot.performance === 0 ? 'text-slate-400' : bot.performance > 0 ? 'text-neon-green drop-shadow-[0_0_8px_rgba(10,255,96,0.5)]' : 'text-rose-400 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]'}`}>
                {bot.performance ? (bot.performance > 0 ? '+' : '') + bot.performance.toFixed(2) + '%' : '0.00%'}
             </div>
          </div>
       </div>

       {/* Detailed Stats Grid */}
       <div className="mt-3 pt-2 border-t border-slate-800/50 grid grid-cols-4 gap-1 relative z-10">
           <div className="bg-slate-950/50 rounded p-1 text-center border border-slate-800">
               <div className="text-[7px] text-slate-500 font-bold uppercase">Wins</div>
               <div className="text-[10px] font-mono font-bold text-emerald-400">{stats.wins}</div>
           </div>
           <div className="bg-slate-950/50 rounded p-1 text-center border border-slate-800">
               <div className="text-[7px] text-slate-500 font-bold uppercase">Loss</div>
               <div className="text-[10px] font-mono font-bold text-rose-400">{stats.losses}</div>
           </div>
           <div className="bg-slate-950/50 rounded p-1 text-center border border-slate-800">
               <div className="text-[7px] text-slate-500 font-bold uppercase">Total</div>
               <div className="text-[10px] font-mono font-bold text-white">{stats.total}</div>
           </div>
           <div className="bg-slate-950/50 rounded p-1 text-center border border-slate-800">
               <div className="text-[7px] text-slate-500 font-bold uppercase">Profit</div>
               <div className={`text-[10px] font-mono font-bold ${stats.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                   {stats.profit >= 0 ? '+' : ''}{stats.profit.toFixed(1)}
               </div>
           </div>
       </div>

       <div className="mt-3 pt-2 border-t border-slate-700/50 flex items-center justify-between relative z-10">
          {isEditing ? (
             <div className="flex items-center space-x-2 animate-fade-in w-full">
                <div>
                  <label className="text-[8px] text-slate-500 block mb-0.5 font-bold">STAKE</label>
                  <input 
                    type="number" 
                    value={stake} 
                    onChange={e => setStake(parseFloat(e.target.value))}
                    className="w-16 bg-slate-950 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:border-neon-blue outline-none shadow-inner font-mono"
                  />
                </div>
                {(bot.strategy === 'MARTINGALE' || bot.strategy === 'DIGIT') && (
                  <div>
                    <label className="text-[8px] text-slate-500 block mb-0.5 font-bold">MULT.</label>
                    <input 
                      type="number" 
                      value={multiplier} 
                      onChange={e => setMultiplier(parseFloat(e.target.value))}
                      className="w-12 bg-slate-950 border border-slate-600 rounded px-2 py-1 text-xs text-white focus:border-neon-blue outline-none shadow-inner font-mono"
                    />
                  </div>
                )}
                <button onClick={handleSave} className="text-neon-green hover:text-white bg-neon-green/10 p-1.5 rounded mt-4 border border-neon-green/20 hover:bg-neon-green/30 transition-all ml-auto">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </button>
             </div>
          ) : (
             <div className="flex space-x-4 items-center">
               <div className="text-[10px] text-slate-400 font-medium">
                  Stake: <span className="text-white font-mono font-bold">${bot.parameters.stake}</span>
               </div>
               {bot.prediction !== undefined && (
                 <div className="text-[10px] text-slate-400 font-medium">
                    Pred: <span className="text-neon-blue font-mono font-bold">{bot.prediction}</span>
                 </div>
               )}
             </div>
          )}

          {!isEditing && (
              <div className="flex space-x-2 items-center">
                <button onClick={() => setIsEditing(!isEditing)} className="text-slate-400 hover:text-white hover:bg-slate-700 transition-all p-1.5 rounded" title="Configure">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
                </button>
                
                {!isActive && (
                    <button 
                        onClick={() => onReset && onReset(bot.id)} 
                        className="text-amber-400 hover:text-amber-100 bg-amber-500/10 hover:bg-amber-500 transition-all p-1.5 rounded shadow-[0_0_10px_rgba(245,158,11,0.1)] border border-amber-500/20" 
                        title="Reset Stats"
                    >
                         <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                    </button>
                )}

                {isActive ? (
                    <button onClick={() => onStop && onStop(bot.id)} className="text-rose-400 hover:text-rose-100 bg-rose-500/10 hover:bg-rose-500 transition-all p-1.5 rounded shadow-[0_0_10px_rgba(244,63,94,0.1)] hover:shadow-[0_0_15px_rgba(244,63,94,0.5)] border border-rose-500/20 group/stop" title="Stop Bot">
                        <svg className="w-4 h-4 group-hover/stop:animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 01-1 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" /></svg>
                    </button>
                ) : (
                    <button onClick={() => onStart && onStart(bot)} className="text-emerald-400 hover:text-emerald-100 bg-emerald-500/10 hover:bg-emerald-600 transition-all p-1.5 rounded shadow-[0_0_10px_rgba(16,185,129,0.1)] hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] border border-emerald-500/20 group/play" title="Start Bot">
                        <svg className="w-4 h-4 group-hover/play:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </button>
                )}
              </div>
          )}
       </div>
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ 
  balance, trades, marketData, onTrade, onNavigate, accountType, bots = [], onStopBot, onStartBot, onUpdateBot, onResetSession, onResetBot,
  tradingDirection = 'BOTH', setTradingDirection, language = 'EN',
  showSignals = true, toggleSignals
}) => {
  const [manualStake, setManualStake] = useState(10);
  const [isExecuting, setIsExecuting] = useState(false);
  
  // Trade Cycle State
  const [cycleStatus, setCycleStatus] = useState<'IDLE' | 'SCANNING' | 'RUNNING' | 'COMPLETED'>('IDLE');
  const [cycleResult, setCycleResult] = useState<'WIN' | 'LOSS' | null>(null);
  
  const lastTradeRef = useRef<Trade | null>(null);
  const t = TRANSLATIONS[language];

  const profitToday = useMemo(() => {
    const startOfDay = new Date().setHours(0,0,0,0);
    return trades
      .filter(t => t.timestamp >= startOfDay && t.status !== 'OPEN')
      .reduce((acc, t) => acc + (t.profit || 0), 0);
  }, [trades]);

  const winRate = useMemo(() => {
    const closedTrades = trades.filter(t => t.status !== 'OPEN');
    if (closedTrades.length === 0) return 0;
    const wins = closedTrades.filter(t => t.status === 'WON').length;
    return (wins / closedTrades.length) * 100;
  }, [trades]);

  const activeBotCount = bots.filter(b => b.active).length;
  const activeTrades = trades.filter(t => t.status === 'OPEN');
  const latestTrade = trades[trades.length - 1];

  // --- STRICT EXECUTION CYCLE LOGIC ---
  useEffect(() => {
    // 1. If trades are running, we are RUNNING
    if (activeTrades.length > 0) {
      if (cycleStatus !== 'RUNNING') {
        setCycleStatus('RUNNING');
        setCycleResult(null);
      }
      return;
    }

    // 2. If a trade just finished (latestTrade changed and is not open)
    // We rely on lastTradeRef to detect the "event" of a trade finishing
    if (latestTrade && latestTrade !== lastTradeRef.current) {
      lastTradeRef.current = latestTrade; // Mark as handled
      
      if (latestTrade.status !== 'OPEN') {
        setCycleStatus('COMPLETED');
        setCycleResult(latestTrade.status === 'WON' ? 'WIN' : 'LOSS');
        
        // Schedule exit from COMPLETED state
        const timer = setTimeout(() => {
            // Force a re-evaluation to IDLE, which will then immediately switch to SCANNING if bots are active
            setCycleStatus('IDLE'); 
            setCycleResult(null);
        }, 3000);
        return () => clearTimeout(timer);
      }
    }

    // 3. If we are not in a locked state (RUNNING or COMPLETED), determine idle/scanning
    if (cycleStatus !== 'RUNNING' && cycleStatus !== 'COMPLETED') {
        const targetState = activeBotCount > 0 ? 'SCANNING' : 'IDLE';
        if (cycleStatus !== targetState) {
            setCycleStatus(targetState);
            setCycleResult(null);
        }
    }
  }, [trades, activeBotCount, cycleStatus, latestTrade]);


  const sessionStats = useMemo(() => {
     const wins = trades.filter(t => t.status === 'WON').length; 
     const losses = trades.filter(t => t.status === 'LOST').length;
     return { runs: wins + losses, wins, losses };
  }, [trades]);

  const displayBots = bots; 

  const indicators = useMemo(() => {
    const prices = getPrices(marketData);
    const rsi = calculateRSI(prices);
    const macd = calculateMACD(prices);
    const trend = analyzeTrend(prices);
    const stoch = calculateStochastic(marketData);
    const atr = calculateATR(marketData);
    const pivot = calculatePivotPoints(marketData);
    
    // Safety check for empty data
    if (prices.length === 0) {
        return {
            rsi: 50, macd: {macd:0, signal:0, histogram:0}, trend: 'NEUTRAL' as const, volatility: "0.00", strength: 50, prices: [], stoch: {k:50, d:50}, atr: 0, pivot: {pivot:0, r1:0, s1:0}
        };
    }

    const recentPrices = prices.slice(-20);
    const mean = recentPrices.reduce((a,b) => a+b,0) / recentPrices.length;
    const variance = recentPrices.reduce((a,b) => a + Math.pow(b - mean, 2), 0) / recentPrices.length;
    const volatility = mean > 0 ? Math.sqrt(variance) : 0;

    let strength = 50;
    if (trend === 'BULLISH') strength += 20;
    if (trend === 'BEARISH') strength -= 20;
    if (rsi < 30) strength += 25; 
    if (rsi > 70) strength -= 25; 
    if (macd.histogram > 0) strength += 10; else strength -= 10;
    
    strength = Math.max(0, Math.min(100, strength));

    return {
      rsi, macd, trend, volatility: mean > 0 ? (volatility / mean * 1000).toFixed(2) : "0.00", strength, prices, stoch, atr, pivot
    };
  }, [marketData]);

  const getRsiStatus = (rsi: number) => {
    if (rsi < 30) return 'OVERSOLD';
    if (rsi > 70) return 'OVERBOUGHT';
    return 'NEUTRAL';
  };

  const signalAnalysis = useMemo(() => {
      const { trend, rsi, macd, prices } = indicators;
      if (prices.length === 0) return { status: 'WAIT' as SignalStatus, factors: { trend: 'NEUTRAL', momentum: 'NEUTRAL', priceAction: 'NEUTRAL' } };

      const currentPrice = prices[prices.length - 1];
      const ema9 = calculateEMA(prices, 9);
      const curEma9 = ema9[ema9.length - 1];

      const trendAligned = (trend === 'BULLISH') ? 'UP' : (trend === 'BEARISH') ? 'DOWN' : 'NEUTRAL';
      const momentum = (rsi < 70 && rsi > 40 && macd.histogram > 0) ? 'UP' : (rsi > 30 && rsi < 60 && macd.histogram < 0) ? 'DOWN' : 'NEUTRAL';
      const priceAction = (currentPrice > curEma9) ? 'UP' : 'DOWN';

      let score = 0;
      if (trendAligned === 'UP') score++;
      if (momentum === 'UP') score++;
      if (priceAction === 'UP') score++;
      
      if (trendAligned === 'DOWN') score--;
      if (momentum === 'DOWN') score--;
      if (priceAction === 'DOWN') score--;

      let status: SignalStatus = 'WAIT';
      if (score === 3) status = 'STRONG_BUY';
      else if (score === 2) status = 'CONFIRMING';
      else if (score === -3) status = 'STRONG_SELL';
      else if (score === -2) status = 'CONFIRMING';

      if (status === 'CONFIRMING') {
         if (score === 2 && rsi < 30) status = 'BUY'; 
         if (score === -2 && rsi > 70) status = 'SELL';
      }

      return { status, factors: { trend: trendAligned, momentum, priceAction } };
  }, [indicators]);

  const currentSignal = signalAnalysis.status;

  const handleExecuteSignal = () => {
      setIsExecuting(true);
      if (currentSignal === 'STRONG_BUY' || currentSignal === 'BUY') {
          onTrade(manualStake, TradeType.CALL, 5);
      } else if (currentSignal === 'STRONG_SELL' || currentSignal === 'SELL') {
          onTrade(manualStake, TradeType.PUT, 5);
      }
      setTimeout(() => setIsExecuting(false), 1000);
  };

  // Trade Duration for CSS Animation
  const currentTradeDuration = activeTrades.length > 0 ? (activeTrades[0].duration || 5) : 0;
  
  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto relative mb-24 lg:mb-0">
      
       {/* Real-time Market Chart - LARGER WINDOW */}
       <div className="w-full bg-slate-900/90 backdrop-blur-xl rounded-xl border border-white/10 p-3 lg:p-4 shadow-2xl relative overflow-hidden group animate-slide-down hover:border-neon-blue/30 transition-colors duration-500">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-800 via-neon-blue/20 to-slate-800"></div>
          
          <div className="flex justify-between items-center mb-4">
               <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse shadow-glow-green"></div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Live Market Data</h3>
               </div>
               
               <button 
                  onClick={onResetSession}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-white/10 text-[10px] font-bold text-slate-400 hover:text-white hover:bg-rose-500/20 hover:border-rose-500/50 transition-all flex items-center space-x-2 group/reset"
               >
                  <svg className="w-3.5 h-3.5 group-hover/reset:rotate-180 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Reset Trades</span>
               </button>
          </div>

          <div className="h-[400px] lg:h-[600px] w-full bg-slate-950/50 rounded-lg border border-white/5 overflow-hidden relative">
              <MarketChart data={marketData} trades={trades} symbol="R_100" showXAxis={true} />
          </div>
      </div>

      {/* Algo-Execution Cycle - REDESIGNED TO MATCH SCREENSHOT */}
      <div className="w-full bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-white/10 p-4 lg:p-8 shadow-2xl relative overflow-hidden group animate-slide-down hover:shadow-glow-blue/20 transition-all">
          
          {/* Main Visualizer Container */}
          <div className="flex flex-col space-y-4 lg:space-y-8">
              
              {/* Progress Bar Container */}
              <div className="relative w-full h-2 bg-slate-800 rounded-full my-6 flex items-center justify-between">
                  {/* The Blue Progress Line */}
                  <div 
                    className="absolute top-0 left-0 h-full bg-blue-500 shadow-[0_0_15px_#3b82f6] rounded-full transition-all duration-300 ease-out z-0"
                    style={{ 
                        width: cycleStatus === 'IDLE' ? '0%' : 
                               cycleStatus === 'SCANNING' ? '25%' : 
                               cycleStatus === 'RUNNING' ? '60%' : '100%' 
                    }}
                  ></div>

                  {/* Node 1: ANALYZING */}
                  <div className="relative z-10">
                      <div className={`w-3 h-3 lg:w-4 lg:h-4 rounded-full border-2 transition-all duration-300 ${cycleStatus !== 'IDLE' ? 'bg-blue-500 border-blue-400 shadow-[0_0_10px_#3b82f6]' : 'bg-slate-900 border-slate-600'}`}>
                         {cycleStatus === 'SCANNING' && <div className="absolute inset-0 w-full h-full rounded-full bg-blue-500 animate-ping opacity-75"></div>}
                      </div>
                      <span className={`absolute -bottom-6 lg:-bottom-8 left-1/2 -translate-x-1/2 text-[8px] lg:text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${cycleStatus !== 'IDLE' ? 'text-blue-400' : 'text-slate-600'}`}>Analyzing</span>
                  </div>

                  {/* Node 2: CONTRACT OPEN */}
                  <div className="relative z-10">
                      <div className={`w-5 h-5 lg:w-6 lg:h-6 rounded-full border-4 transition-all duration-300 flex items-center justify-center ${cycleStatus === 'RUNNING' || cycleStatus === 'COMPLETED' ? 'bg-slate-900 border-blue-500 shadow-[0_0_15px_#3b82f6]' : 'bg-slate-900 border-slate-600'}`}>
                         {cycleStatus === 'RUNNING' && (
                             <svg className="w-3 h-3 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                             </svg>
                         )}
                      </div>
                      <span className={`absolute -bottom-6 lg:-bottom-8 left-1/2 -translate-x-1/2 text-[8px] lg:text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${cycleStatus === 'RUNNING' || cycleStatus === 'COMPLETED' ? 'text-white' : 'text-slate-600'}`}>Contract Open</span>
                  </div>

                  {/* Node 3: CONTRACT CLOSED */}
                  <div className="relative z-10">
                      <div className={`w-3 h-3 lg:w-4 lg:h-4 rounded-full border-2 transition-all duration-300 ${cycleStatus === 'COMPLETED' ? 'bg-blue-500 border-blue-400 shadow-[0_0_10px_#3b82f6]' : 'bg-slate-900 border-slate-600'}`}>
                      </div>
                      <span className={`absolute -bottom-6 lg:-bottom-8 left-1/2 -translate-x-1/2 text-[8px] lg:text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${cycleStatus === 'COMPLETED' ? 'text-slate-300' : 'text-slate-600'}`}>Contract Closed</span>
                  </div>
              </div>

              {/* Controls and Result Area */}
              <div className="flex flex-col sm:flex-row justify-between items-center pt-6 border-t border-slate-800/50 gap-4">
                  <div className="flex items-center space-x-4 w-full sm:w-auto">
                      <button 
                         disabled 
                         className="w-10 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 cursor-not-allowed hidden sm:flex"
                      >
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                      </button>
                      <div className="h-10 px-6 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-center w-full sm:w-auto min-w-[120px]">
                          {cycleStatus === 'IDLE' && <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">IDLE</span>}
                          {cycleStatus === 'SCANNING' && <span className="text-xs font-bold text-blue-400 uppercase tracking-widest animate-pulse">SCANNING...</span>}
                          {cycleStatus === 'RUNNING' && <span className="text-xs font-bold text-white uppercase tracking-widest">EXECUTING</span>}
                          {cycleStatus === 'COMPLETED' && (
                              <span className={`text-xs font-black uppercase tracking-widest ${cycleResult === 'WIN' ? 'text-neon-green' : 'text-rose-500'}`}>
                                  {cycleResult === 'WIN' ? 'PROFIT' : 'LOSS'}
                              </span>
                          )}
                      </div>
                  </div>

                  <div className="flex items-center space-x-2 w-full sm:w-auto">
                       <div className={`px-8 py-3 rounded-lg font-black text-xs uppercase tracking-widest shadow-lg transition-all w-full text-center ${activeBotCount > 0 ? 'bg-rose-500 text-white shadow-rose-900/30' : 'bg-slate-700 text-slate-400'}`}>
                           {activeBotCount > 0 ? 'STOP' : 'STOPPED'}
                       </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Active Bots Section */}
      {displayBots.length > 0 && (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4 animate-slide-down">
            {displayBots.map(bot => {
               const botTrades = trades.filter(t => t.botId === bot.id);
               const wins = botTrades.filter(t => t.status === 'WON').length;
               const losses = botTrades.filter(t => t.status === 'LOST').length;
               const profit = botTrades.reduce((acc, t) => acc + (t.profit || 0), 0);
               const stats = { wins, losses, total: botTrades.length, profit };
               
               return (
                  <ActiveBotCard key={bot.id} bot={bot} stats={stats} onStop={onStopBot} onStart={onStartBot} onUpdate={onUpdateBot} onReset={onResetBot} language={language} />
               );
            })}
         </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/60 backdrop-blur-xl rounded-xl border border-white/10 p-4 shadow-xl flex items-center justify-between relative overflow-hidden group hover:border-neon-blue/30 transition-all h-24">
             <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{t.totalBalance}</p>
                <h2 className="text-2xl font-black text-white tracking-tight drop-shadow-[0_0_10px_rgba(255,255,255,0.1)]">${balance.toFixed(2)}</h2>
             </div>
             <div className="w-10 h-10 rounded-xl bg-neon-blue/10 flex items-center justify-center border border-neon-blue/20 shadow-glow-blue group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5 text-neon-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             </div>
          </div>
          
          <div className="bg-slate-800/60 backdrop-blur-xl rounded-xl border border-white/10 p-4 shadow-xl flex items-center justify-between relative overflow-hidden group hover:border-slate-600 transition-all h-24">
             <div className={`absolute inset-0 bg-gradient-to-r ${profitToday >= 0 ? 'from-neon-green/5' : 'from-rose-600/5'} to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}></div>
             <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{t.profitToday}</p>
                <h2 className={`text-2xl font-black tracking-tight ${profitToday >= 0 ? 'text-neon-green drop-shadow-[0_0_10px_rgba(10,255,96,0.4)]' : 'text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.4)]'}`}>
                   {profitToday >= 0 ? '+' : ''}${profitToday.toFixed(2)}
                </h2>
             </div>
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all group-hover:scale-110 ${profitToday >= 0 ? 'bg-neon-green/10 border-neon-green/20 text-neon-green shadow-glow-green' : 'bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.3)]'}`}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
             </div>
          </div>

          <div className="bg-slate-800/60 backdrop-blur-xl rounded-xl border border-white/10 p-4 shadow-xl flex items-center justify-between relative overflow-hidden group hover:border-neon-purple/30 transition-all h-24">
             <div className="absolute inset-0 bg-gradient-to-r from-neon-purple/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{t.winRate}</p>
                <div className="flex items-end space-x-2">
                   <h2 className="text-2xl font-black text-white tracking-tight drop-shadow-[0_0_10px_rgba(188,19,254,0.3)]">{winRate.toFixed(1)}%</h2>
                   <span className="text-[10px] text-slate-500 mb-1.5 font-mono">{trades.length} Trades</span>
                </div>
             </div>
              <div className="w-10 h-10 rounded-xl bg-neon-purple/10 flex items-center justify-center border border-neon-purple/20 shadow-glow-purple group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5 text-neon-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
             </div>
          </div>
      </div>

        <div className="space-y-4 flex flex-col mt-4">
           {/* AI Signal Generator - HUD Style */}
           <button 
              onClick={toggleSignals}
              className={`w-full py-4 rounded-xl border transition-all duration-300 relative overflow-hidden group ${
                  showSignals 
                  ? 'bg-slate-900/90 border-neon-blue shadow-[0_0_30px_rgba(0,243,255,0.2)]' 
                  : 'bg-slate-800/80 border-white/10 hover:border-slate-500'
              }`}
           >
               <div className={`absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20`}></div>
               <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-neon-blue to-purple-600 shadow-[0_0_10px_#00f3ff]"></div>
               
               <div className="flex items-center justify-between px-5 relative z-10">
                  <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${showSignals ? 'bg-neon-blue text-black shadow-glow-blue animate-pulse-glow' : 'bg-slate-700 text-slate-400'}`}>
                          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      </div>
                      <div className="text-left">
                          <h3 className={`text-sm font-black uppercase tracking-widest ${showSignals ? 'text-white' : 'text-slate-400'}`}>AI Signal Generator</h3>
                          <p className="text-[9px] text-slate-500 font-bold uppercase">{showSignals ? "Scanning Algorithms Active" : "Tap to Initiate Scan"}</p>
                      </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full border-2 ${showSignals ? 'bg-neon-green border-neon-green shadow-glow-green animate-ping' : 'bg-transparent border-slate-600'}`}></div>
               </div>
           </button>

           {showSignals && (
             <div className={`flex-grow bg-slate-900/90 backdrop-blur-xl rounded-xl border p-4 relative overflow-hidden transition-all duration-500 flex flex-col justify-between ${
                 currentSignal.includes('BUY') && currentSignal !== 'CONFIRMING' ? 'border-neon-green/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]' :
                 currentSignal.includes('SELL') && currentSignal !== 'CONFIRMING' ? 'border-rose-500/50 shadow-[0_0_30px_rgba(244,63,94,0.15)]' :
                 currentSignal === 'CONFIRMING' ? 'border-amber-500/50 shadow-[0_0_30px_rgba(245,158,11,0.15)]' :
                 'border-white/10 shadow-lg'
             }`}>
                 {/* Signal HUD Content ... */}
                 <div className="flex justify-between items-center mb-4">
                     <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-700 pb-1">Live Market Scanner</span>
                     {currentSignal !== 'WAIT' && (
                        <div className="flex space-x-1">
                           {[1,2,3].map(i => (
                               <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= Math.abs(signalAnalysis.status === 'WAIT' ? 0 : signalAnalysis.factors.trend === 'UP' ? 3 : 3) ? 'bg-neon-blue shadow-glow-blue' : 'bg-slate-800'}`}></div>
                           ))}
                        </div>
                     )}
                 </div>

                 <div className="flex flex-col items-center justify-center py-4 relative">
                     <div className="absolute inset-0 flex items-center justify-center opacity-10">
                         <div className={`w-32 h-32 rounded-full border-[20px] border-dashed animate-spin-slow ${currentSignal.includes('BUY') ? 'border-neon-green' : currentSignal.includes('SELL') ? 'border-rose-500' : 'border-slate-700'}`}></div>
                     </div>
                     <div className={`text-3xl lg:text-4xl font-black tracking-tighter drop-shadow-2xl mb-1 relative z-10 text-center ${
                         currentSignal === 'STRONG_BUY' ? 'text-neon-green animate-pulse' :
                         currentSignal === 'BUY' ? 'text-emerald-400' :
                         currentSignal === 'STRONG_SELL' ? 'text-rose-500 animate-pulse' :
                         currentSignal === 'SELL' ? 'text-rose-400' : 
                         currentSignal === 'CONFIRMING' ? 'text-amber-400 animate-pulse' : 'text-slate-600'
                     }`}>
                         {currentSignal === 'STRONG_BUY' ? 'STRONG BUY' :
                          currentSignal === 'BUY' ? 'BUY ENTRY' :
                          currentSignal === 'STRONG_SELL' ? 'STRONG SELL' :
                          currentSignal === 'SELL' ? 'SELL ENTRY' : 
                          currentSignal === 'CONFIRMING' ? 'ANALYZING' : 'WAITING'}
                     </div>
                     <div className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.3em]">Signal Status</div>
                 </div>

                 <div className="grid grid-cols-3 gap-2 mt-auto mb-4">
                    {[{ label: 'TREND', val: signalAnalysis.factors.trend }, { label: 'MOMENTUM', val: signalAnalysis.factors.momentum }, { label: 'POWER', val: signalAnalysis.factors.priceAction }].map((item, i) => (
                         <div key={i} className="bg-slate-950/80 rounded-lg p-2 text-center border border-slate-800/50 flex flex-col items-center justify-center group hover:border-slate-600 transition-colors">
                            <div className={`w-2 h-2 rounded-full mb-1.5 ${item.val === 'UP' ? 'bg-neon-green shadow-glow-green' : item.val === 'DOWN' ? 'bg-rose-500 shadow-[0_0_5px_#f43f5e]' : 'bg-slate-700'}`}></div>
                            <span className="text-[7px] font-black text-slate-500 uppercase tracking-wider group-hover:text-slate-300">{item.label}</span>
                         </div>
                    ))}
                 </div>

                 <div className="mt-2">
                     {(currentSignal === 'STRONG_BUY' || currentSignal === 'STRONG_SELL' || currentSignal === 'BUY' || currentSignal === 'SELL') ? (
                         <button 
                             onClick={handleExecuteSignal} 
                             disabled={isExecuting} 
                             className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-white shadow-2xl transition-all active:scale-95 flex items-center justify-center space-x-3 relative overflow-hidden group ${
                                 isExecuting ? 'bg-slate-700 cursor-not-allowed' : 
                                 currentSignal.includes('BUY') ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-glow-green' : 
                                 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.5)]'
                             }`}
                         >
                             <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                             <svg className={`w-4 h-4 ${isExecuting ? 'animate-spin' : 'animate-bounce'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 {isExecuting ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />}
                             </svg>
                             <span>{isExecuting ? 'SENDING ORDER...' : `EXECUTE ${currentSignal.includes('BUY') ? 'CALL' : 'PUT'}`}</span>
                         </button>
                     ) : (
                         <div className="w-full py-4 rounded-xl bg-slate-800/30 border-2 border-slate-800 border-dashed text-[9px] font-bold text-slate-600 flex items-center justify-center uppercase tracking-[0.2em]">
                             {currentSignal === 'CONFIRMING' ? (
                                 <><span className="w-1.5 h-1.5 bg-amber-500 rounded-full mr-3 animate-ping"></span>VERIFYING SETUP...</>
                             ) : (
                                 <><span className="w-1.5 h-1.5 bg-slate-600 rounded-full mr-3"></span>SCANNING MARKETS...</>
                             )}
                         </div>
                     )}
                 </div>
             </div>
           )}
        </div>

      {/* Technical Insight - ENRICHED */}
      <div className="bg-slate-900/80 backdrop-blur-xl rounded-xl border border-white/10 shadow-xl p-4 lg:p-6 mt-4 relative overflow-hidden hover:shadow-glow-blue/10 transition-shadow">
         <div className="absolute top-0 right-0 w-64 h-64 bg-neon-blue/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3"></div>
         
         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-white/5 pb-4 relative z-10 gap-3">
             <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center">
               <svg className="w-5 h-5 mr-2 text-neon-blue drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
               Technical Insight
             </h3>
             <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3 px-4 py-1.5 rounded-full bg-slate-950 border border-slate-800 shadow-inner">
                   <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">Signal Strength</span>
                   <div className="w-24 sm:w-32 h-2 bg-slate-800 rounded-full overflow-hidden relative">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${indicators.strength > 60 ? 'bg-neon-green shadow-[0_0_10px_#10b981]' : indicators.strength < 40 ? 'bg-rose-500 shadow-[0_0_10px_#f43f5e]' : 'bg-amber-400 shadow-[0_0_10px_#fbbf24]'}`} 
                        style={{ width: `${indicators.strength}%` }}
                      ></div>
                   </div>
                   <span className="text-[10px] font-mono font-bold text-white">{indicators.strength}%</span>
                </div>
             </div>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {/* Oscillators */}
            <div className="space-y-4 h-full flex flex-col">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center"><span className="w-1 h-3 bg-neon-blue mr-2 rounded-full"></span>Oscillators</h4>
               <div className="flex-grow space-y-4">
                   <div className="h-32">
                       <IndicatorTile 
                          title="RSI (14)" 
                          value={indicators.rsi.toFixed(1)} 
                          status={getRsiStatus(indicators.rsi)} 
                          detail={indicators.rsi > 70 ? 'Overbought' : indicators.rsi < 30 ? 'Oversold' : 'Neutral'}
                          gaugeValue={indicators.rsi}
                       />
                   </div>
                   <div className="h-32">
                       <IndicatorTile 
                          title="Stochastic %K" 
                          value={indicators.stoch?.k?.toFixed(1) || '0.0'} 
                          status={indicators.stoch?.k > 80 ? 'OVERBOUGHT' : indicators.stoch?.k < 20 ? 'OVERSOLD' : 'NEUTRAL'} 
                          detail="Momentum"
                          gaugeValue={indicators.stoch?.k || 0}
                       />
                   </div>
               </div>
            </div>

            {/* Trends */}
            <div className="space-y-4 h-full flex flex-col">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center"><span className="w-1 h-3 bg-purple-500 mr-2 rounded-full"></span>Trend Analysis</h4>
               <div className="flex-grow space-y-4">
                   <div className="h-32">
                       <IndicatorTile 
                          title="SMA Trend (20/50)" 
                          value={indicators.trend} 
                          status={indicators.trend} 
                          detail={indicators.trend === 'BULLISH' ? 'Uptrend Confirmed' : 'Downtrend Confirmed'}
                          isNeutral={indicators.trend === 'NEUTRAL'}
                       />
                   </div>
                   <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 flex flex-col space-y-3 relative overflow-hidden h-32 justify-center hover:border-white/20 transition-colors">
                       <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <span className="text-[9px] font-bold text-slate-400 uppercase">ATR (Volatility)</span>
                          <span className="text-white font-mono font-bold">{indicators.atr?.toFixed(4) || '0.0000'}</span>
                       </div>
                       <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-slate-400 uppercase">Volatility %</span>
                          <span className="text-neon-blue font-mono font-bold">{indicators.volatility}%</span>
                       </div>
                       <div className="absolute bottom-0 left-0 h-0.5 bg-neon-blue/30 w-full"></div>
                   </div>
               </div>
            </div>

            {/* Levels */}
            <div className="space-y-4 h-full flex flex-col">
               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center"><span className="w-1 h-3 bg-emerald-500 mr-2 rounded-full"></span>Key Levels</h4>
               <div className="bg-slate-900/80 p-4 rounded-xl border border-white/5 h-full relative overflow-hidden flex flex-col justify-between hover:border-white/20 transition-colors">
                  {marketData.length > 0 && (
                      <div className="space-y-4 h-full flex flex-col justify-center">
                          <div className="flex justify-between items-center bg-rose-500/10 p-3 rounded border border-rose-500/20">
                             <span className="text-[9px] text-rose-400 font-bold uppercase">Resistance (R1)</span>
                             <span className="text-xs font-mono text-white font-bold">{indicators.pivot?.r1?.toFixed(3) || '0.000'}</span>
                          </div>
                          <div className="flex justify-between items-center bg-amber-500/10 p-3 rounded border border-amber-500/20">
                             <span className="text-[9px] text-amber-400 font-bold uppercase">Pivot Point</span>
                             <span className="text-xs font-mono text-white font-bold">{indicators.pivot?.pivot?.toFixed(3) || '0.000'}</span>
                          </div>
                          <div className="flex justify-between items-center bg-emerald-500/10 p-3 rounded border border-emerald-500/20">
                             <span className="text-[9px] text-emerald-400 font-bold uppercase">Support (S1)</span>
                             <span className="text-xs font-mono text-white font-bold">{indicators.pivot?.s1?.toFixed(3) || '0.000'}</span>
                          </div>
                      </div>
                  )}
               </div>
            </div>
         </div>

         {/* Action Bar */}
         <div className="mt-8 pt-6 border-t border-white/5 relative z-10">
             <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                 
                 <div className="flex items-center space-x-4 w-full md:w-auto p-1 bg-slate-950/50 rounded-xl border border-slate-800 justify-center">
                    <div className="relative group">
                       <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">$</span>
                       <input 
                          type="number" 
                          value={manualStake}
                          onChange={(e) => setManualStake(parseFloat(e.target.value))}
                          className="bg-slate-900 border border-slate-700 rounded-lg py-2.5 pl-8 pr-4 text-white font-mono text-lg font-bold w-28 focus:border-neon-blue outline-none transition-all shadow-inner"
                       />
                    </div>
                    <div className="flex space-x-1 pr-1">
                       {[10, 25, 50, 100].map(val => (
                           <button 
                             key={val} 
                             onClick={() => setManualStake(val)}
                             className={`px-3 py-2 rounded-lg text-[10px] font-bold transition-all border ${manualStake === val ? 'bg-neon-blue text-black border-neon-blue shadow-glow-blue' : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white hover:border-slate-600'}`}
                           >
                             ${val}
                           </button>
                       ))}
                    </div>
                 </div>

                 <div className="flex space-x-4 w-full md:w-auto">
                     <button 
                       onClick={() => onTrade(manualStake, TradeType.CALL, 5)}
                       disabled={tradingDirection === 'PUT_ONLY'}
                       className={`flex-1 md:flex-none px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black uppercase text-sm tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-all active:scale-95 flex items-center justify-center border-b-4 border-emerald-800 group relative overflow-hidden ${tradingDirection === 'PUT_ONLY' ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                     >
                        <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                        <svg className="w-5 h-5 mr-2 group-hover:-translate-y-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" /></svg>
                        <span className="relative z-10">CALL</span>
                     </button>
                     <button 
                       onClick={() => onTrade(manualStake, TradeType.PUT, 5)}
                       disabled={tradingDirection === 'CALL_ONLY'}
                       className={`flex-1 md:flex-none px-8 py-4 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white font-black uppercase text-sm tracking-widest shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-all active:scale-95 flex items-center justify-center border-b-4 border-rose-800 group relative overflow-hidden ${tradingDirection === 'CALL_ONLY' ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                     >
                        <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                        <svg className="w-5 h-5 mr-2 group-hover:translate-y-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                        <span className="relative z-10">PUT</span>
                     </button>
                 </div>

             </div>
         </div>
      </div>
    </div>
  );
};