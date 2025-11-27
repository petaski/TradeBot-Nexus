import React, { useState } from 'react';
import { MarketChart } from './MarketChart';
import { TradeType, MarketData, Language, Trade } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface TradingViewProps {
  symbol: string;
  setSymbol: (s: string) => void;
  onTrade: (amount: number, type: TradeType, duration: number, prediction?: number) => void;
  currentPrice: number;
  marketData: MarketData[];
  language?: Language;
  trades?: Trade[];
}

export const TradingView: React.FC<TradingViewProps> = ({ symbol, setSymbol, onTrade, currentPrice, marketData, language = 'EN', trades = [] }) => {
  const [amount, setAmount] = useState(10.00);
  const [duration, setDuration] = useState(5);
  const [tradeType, setTradeType] = useState<TradeType>(TradeType.CALL);
  const [prediction, setPrediction] = useState(0);
  const t = TRANSLATIONS[language];

  // Filter trades for this view to show recent history
  const recentTrades = trades.slice(-10).reverse();

  return (
    <div className="flex flex-col lg:flex-row h-auto lg:h-[calc(100vh-140px)] border-t border-white/10 animate-fade-in mb-20 lg:mb-0">
      
      {/* Control Panel - Cockpit Style */}
      <div className="w-full lg:w-80 bg-slate-900/90 backdrop-blur-xl border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col p-4 lg:p-6 shadow-2xl z-10 relative overflow-hidden flex-shrink-0">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
          <div className="absolute top-0 left-0 w-full lg:w-full h-1 lg:h-1 bg-gradient-to-r from-neon-blue to-purple-600"></div>
          
          <h2 className="text-white font-black uppercase tracking-widest mb-4 lg:mb-6 flex items-center text-sm relative z-10">
             <svg className="w-5 h-5 mr-2 text-neon-blue drop-shadow-[0_0_8px_rgba(0,243,255,0.8)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
             Trade Controls
          </h2>

          <div className="space-y-4 lg:space-y-6 flex-grow relative z-10">
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                  {/* Market Selector */}
                  <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t.symbol}</label>
                      <select 
                        value={symbol}
                        onChange={(e) => setSymbol(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white font-bold focus:border-neon-blue outline-none shadow-inner transition-all cursor-pointer hover:border-slate-600 text-xs lg:text-sm"
                      >
                        <option value="R_100">Volatility 100 (1s)</option>
                        <option value="R_75">Volatility 75 (1s)</option>
                        <option value="R_50">Volatility 50 (1s)</option>
                        <option value="R_25">Volatility 25 (1s)</option>
                        <option value="R_10">Volatility 10 (1s)</option>
                        <option value="1HZ100V">Volatility 100 (1s)</option>
                        <option value="1HZ10V">Volatility 10 (1s)</option>
                        <option value="EURUSD">EUR/USD</option>
                        <option value="BTCUSD">BTC/USD</option>
                      </select>
                  </div>

                  {/* Stake */}
                  <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t.stakeAmount}</label>
                      <div className="relative group">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold group-focus-within:text-neon-blue transition-colors">$</span>
                          <input 
                            type="number" 
                            value={amount}
                            onChange={(e) => setAmount(parseFloat(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-4 py-3 text-white font-mono font-bold focus:border-neon-blue outline-none shadow-inner transition-all text-xs lg:text-sm"
                          />
                      </div>
                  </div>
              </div>

              {/* Trade Type Selector */}
              <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Trade Type</label>
                  <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => setTradeType(TradeType.CALL)}
                        className={`px-2 lg:px-3 py-2 rounded-lg text-xs font-bold transition-all ${tradeType === TradeType.CALL || tradeType === TradeType.PUT ? 'bg-slate-700 text-white border border-slate-500 shadow-[0_0_10px_rgba(255,255,255,0.1)]' : 'bg-slate-950 text-slate-500 border border-slate-800 hover:border-slate-600'}`}
                      >
                        Rise / Fall
                      </button>
                      <button 
                        onClick={() => setTradeType(TradeType.DIGIT_MATCH)}
                        className={`px-2 lg:px-3 py-2 rounded-lg text-xs font-bold transition-all ${tradeType.startsWith('DIGIT') ? 'bg-slate-700 text-white border border-slate-500 shadow-[0_0_10px_rgba(255,255,255,0.1)]' : 'bg-slate-950 text-slate-500 border border-slate-800 hover:border-slate-600'}`}
                      >
                        Digits
                      </button>
                  </div>
                  
                  {tradeType.startsWith('DIGIT') && (
                      <select 
                        value={tradeType}
                        onChange={(e) => setTradeType(e.target.value as TradeType)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white text-xs mt-2 focus:border-neon-blue outline-none"
                      >
                        <option value={TradeType.DIGIT_MATCH}>Matches</option>
                        <option value={TradeType.DIGIT_DIFF}>Differs</option>
                        <option value={TradeType.DIGIT_OVER}>Over</option>
                        <option value={TradeType.DIGIT_UNDER}>Under</option>
                        <option value={TradeType.DIGIT_EVEN}>Even</option>
                        <option value={TradeType.DIGIT_ODD}>Odd</option>
                      </select>
                  )}
              </div>

              {/* Duration */}
              <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{t.durationTicks}</label>
                  <div className="flex items-center space-x-2">
                      <button onClick={() => setDuration(Math.max(1, duration - 1))} className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 text-white font-bold border border-slate-700 hover:border-slate-500 transition-all">-</button>
                      <input 
                        type="number" 
                        value={duration}
                        onChange={(e) => setDuration(parseInt(e.target.value))}
                        className="flex-grow bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-center text-white font-mono font-bold focus:border-neon-blue outline-none shadow-inner transition-all text-xs lg:text-sm"
                      />
                      <button onClick={() => setDuration(duration + 1)} className="p-3 bg-slate-800 rounded-lg hover:bg-slate-700 text-white font-bold border border-slate-700 hover:border-slate-500 transition-all">+</button>
                  </div>
              </div>

              {/* Prediction (For Digits) */}
              {tradeType.startsWith('DIGIT') && !['DIGIT_EVEN', 'DIGIT_ODD'].includes(tradeType) && (
                 <div className="space-y-2 animate-fade-in">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Prediction</label>
                    <div className="grid grid-cols-5 gap-2">
                        {[0,1,2,3,4,5,6,7,8,9].map(num => (
                            <button
                               key={num}
                               onClick={() => setPrediction(num)}
                               className={`py-2 rounded-md font-mono font-bold text-sm transition-all border ${prediction === num ? 'bg-neon-blue text-black border-neon-blue shadow-glow-blue' : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'}`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                 </div>
              )}

              {/* Payout Info - Hidden on very small screens if needed, but kept for logic */}
              <div className="bg-slate-800/50 rounded-xl p-3 lg:p-4 border border-white/5 lg:mt-auto backdrop-blur-sm">
                  <div className="flex justify-between mb-1">
                      <span className="text-xs text-slate-400">Est. Payout</span>
                      <span className="text-xs font-bold text-emerald-400">
                          ${(amount * (tradeType === TradeType.DIGIT_DIFF ? 0.09 : 0.95)).toFixed(2)}
                      </span>
                  </div>
                  <div className="flex justify-between items-end">
                      <span className="text-xs text-slate-400">Total Return</span>
                      <span className="text-lg font-black text-white drop-shadow-md">
                          ${(amount + (amount * (tradeType === TradeType.DIGIT_DIFF ? 0.09 : 0.95))).toFixed(2)}
                      </span>
                  </div>
              </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4 mt-6 relative z-10">
              <button 
                onClick={() => onTrade(amount, tradeType === TradeType.PUT ? TradeType.PUT : (tradeType.startsWith('DIGIT') ? tradeType : TradeType.CALL), duration, prediction)}
                className="py-3 lg:py-4 bg-gradient-to-b from-emerald-500 to-emerald-700 hover:from-emerald-400 hover:to-emerald-600 rounded-xl text-white font-black uppercase tracking-wider shadow-lg shadow-emerald-900/30 transition-all active:scale-95 flex flex-col items-center justify-center group border-t border-white/20"
              >
                  <span className="text-[8px] lg:text-[10px] opacity-80 mb-0.5 tracking-widest font-bold">{tradeType.startsWith('DIGIT') ? 'EXECUTE' : 'HIGHER'}</span>
                  <span className="text-lg lg:text-xl leading-none group-hover:scale-110 transition-transform drop-shadow-md">CALL</span>
              </button>
              <button 
                onClick={() => onTrade(amount, tradeType === TradeType.CALL ? TradeType.CALL : (tradeType.startsWith('DIGIT') ? tradeType : TradeType.PUT), duration, prediction)}
                className="py-3 lg:py-4 bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 rounded-xl text-white font-black uppercase tracking-wider shadow-lg shadow-rose-900/30 transition-all active:scale-95 flex flex-col items-center justify-center group border-t border-white/20"
              >
                  <span className="text-[8px] lg:text-[10px] opacity-80 mb-0.5 tracking-widest font-bold">{tradeType.startsWith('DIGIT') ? 'EXECUTE' : 'LOWER'}</span>
                  <span className="text-lg lg:text-xl leading-none group-hover:scale-110 transition-transform drop-shadow-md">PUT</span>
              </button>
          </div>
      </div>

      {/* Main Chart Area */}
      <div className="flex-grow flex flex-col relative bg-slate-950/50 backdrop-blur-sm h-[500px] lg:h-auto min-h-[400px]">
          
          {/* Chart Header */}
          <div className="absolute top-4 lg:top-6 left-4 lg:left-6 z-10 pointer-events-none">
              <h1 className="text-3xl lg:text-5xl font-black text-white tracking-tighter drop-shadow-2xl font-mono">
                  {currentPrice.toFixed(4)}
              </h1>
              <div className="flex items-center space-x-2 mt-2">
                  <span className="px-2 py-0.5 bg-slate-800/80 backdrop-blur rounded text-[10px] font-bold text-slate-300 border border-slate-600">{symbol}</span>
                  <span className="px-2 py-0.5 bg-slate-800/80 backdrop-blur rounded text-[10px] font-bold text-slate-300 border border-slate-600">M1</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border backdrop-blur ${marketData.length > 1 && marketData[marketData.length-1].price > marketData[marketData.length-2].price ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' : 'text-rose-400 border-rose-500/30 bg-rose-500/10'}`}>
                      {marketData.length > 1 ? (marketData[marketData.length-1].price - marketData[marketData.length-2].price).toFixed(5) : '0.0000'}
                  </span>
              </div>
          </div>

          {/* Chart */}
          <div className="flex-grow relative w-full h-full">
              <MarketChart data={marketData} trades={trades} symbol={symbol} />
          </div>

          {/* Recent History Bar */}
          <div className="h-16 bg-slate-900/90 backdrop-blur-xl border-t border-white/10 flex items-center px-4 lg:px-6 overflow-x-auto space-x-4 scrollbar-hide z-20">
              <span className="text-[10px] font-bold text-slate-500 uppercase flex-shrink-0 tracking-widest">Recent Trades</span>
              {recentTrades.map(trade => (
                  <div key={trade.id} className={`flex items-center space-x-2 px-3 py-1.5 rounded border flex-shrink-0 backdrop-blur-sm ${trade.profit && trade.profit > 0 ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-400' : 'bg-rose-500/5 border-rose-500/30 text-rose-400'}`}>
                      <span className="font-bold text-xs">{trade.symbol}</span>
                      <span className="font-mono text-xs">{trade.profit && trade.profit > 0 ? '+' : ''}{trade.profit?.toFixed(2)}</span>
                  </div>
              ))}
          </div>

      </div>
    </div>
  );
};