
import React, { useState, useMemo } from 'react';
import { analyzeMarketWithGemini } from '../services/geminiService';
import { MarketData, AIAnalysisResult, TechnicalIndicators, Language } from '../types';
import { calculateRSI, calculateMACD, calculateSMA, analyzeTrend, getPrices } from '../utils/technicalAnalysis';
import { TRANSLATIONS } from '../utils/translations';

interface AIAnalysisProps {
  symbol: string;
  marketData: MarketData[];
  language?: Language;
}

export const AIAnalysis: React.FC<AIAnalysisProps> = ({ symbol, marketData, language = 'EN' }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const t = TRANSLATIONS[language];

  const indicators: TechnicalIndicators = useMemo(() => {
    const prices = getPrices(marketData);
    return {
      rsi: calculateRSI(prices),
      macd: calculateMACD(prices),
      sma20: calculateSMA(prices, 20),
      sma50: calculateSMA(prices, 50),
      trend: analyzeTrend(prices)
    };
  }, [marketData]);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const result = await analyzeMarketWithGemini(symbol, marketData, indicators);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-white flex items-center">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mr-2">
            Gemini
          </span>
          Market Insight
        </h2>
        <span className="text-xs text-slate-500 bg-slate-900 px-2 py-1 rounded">{t.poweredBy}</span>
      </div>

      {/* Technical Summary */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        <div className="bg-slate-900/50 p-2 rounded border border-slate-700 text-center">
          <div className="text-xs text-slate-400">RSI (14)</div>
          <div className={`font-mono font-bold ${indicators.rsi > 70 ? 'text-rose-400' : indicators.rsi < 30 ? 'text-emerald-400' : 'text-white'}`}>
            {indicators.rsi.toFixed(2)}
          </div>
        </div>
        <div className="bg-slate-900/50 p-2 rounded border border-slate-700 text-center">
          <div className="text-xs text-slate-400">Trend</div>
          <div className={`font-mono font-bold text-xs mt-1 ${
             indicators.trend === 'BULLISH' ? 'text-emerald-400' : 
             indicators.trend === 'BEARISH' ? 'text-rose-400' : 'text-yellow-400'
          }`}>
            {indicators.trend}
          </div>
        </div>
        <div className="bg-slate-900/50 p-2 rounded border border-slate-700 text-center">
           <div className="text-xs text-slate-400">MACD</div>
           <div className={`font-mono font-bold text-xs mt-1 ${indicators.macd.histogram > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
             {indicators.macd.histogram.toFixed(4)}
           </div>
        </div>
      </div>

      <div className="flex-grow flex flex-col">
        {!analysis && !loading && (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-4 space-y-4">
             <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center mb-2">
                <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
             </div>
             <p className="text-slate-400 text-sm">
               Gemini will analyze the calculated technicals and price action to provide a forecast.
             </p>
             <button 
               onClick={handleAnalyze}
               className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold rounded-full shadow-lg transition-all transform hover:scale-105"
             >
               {t.generateAnalysis}
             </button>
          </div>
        )}

        {loading && (
          <div className="flex-grow flex flex-col items-center justify-center space-y-4">
            <div className="relative w-12 h-12">
               <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-700 rounded-full"></div>
               <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-slate-300 animate-pulse text-sm">{t.consulting}</p>
          </div>
        )}

        {analysis && !loading && (
          <div className="space-y-4 animate-fade-in">
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/60 p-3 rounded-lg text-center border border-slate-700">
                   <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">{t.sentiment}</div>
                   <div className={`text-lg font-bold ${
                     analysis.sentiment === 'BULLISH' ? 'text-emerald-400' : 
                     analysis.sentiment === 'BEARISH' ? 'text-rose-400' : 'text-yellow-400'
                   }`}>
                     {analysis.sentiment}
                   </div>
                </div>
                <div className="bg-slate-900/60 p-3 rounded-lg text-center border border-slate-700">
                   <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">{t.confidence}</div>
                   <div className="text-lg font-bold text-white">{analysis.confidence}%</div>
                </div>
             </div>

             <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-700">
               <div className="text-slate-400 text-xs uppercase tracking-wider mb-2">{t.reasoning}</div>
               <p className="text-slate-300 text-xs leading-relaxed">{analysis.reasoning}</p>
             </div>

             <div className={`p-3 rounded-lg flex justify-between items-center ${
                analysis.suggestedAction === 'BUY' ? 'bg-emerald-500/20 border border-emerald-500/50' :
                analysis.suggestedAction === 'SELL' ? 'bg-rose-500/20 border border-rose-500/50' :
                'bg-slate-700/50 border border-slate-600'
             }`}>
                <span className="text-sm font-medium text-white">{t.recommended}</span>
                <span className={`font-bold px-3 py-1 text-sm rounded ${
                   analysis.suggestedAction === 'BUY' ? 'bg-emerald-500 text-white' :
                   analysis.suggestedAction === 'SELL' ? 'bg-rose-500 text-white' :
                   'bg-slate-600 text-slate-200'
                }`}>
                   {analysis.suggestedAction}
                </span>
             </div>
             
             <button 
               onClick={handleAnalyze}
               className="w-full py-2 text-xs text-slate-400 hover:text-white transition-colors"
             >
               {t.refreshAnalysis}
             </button>
          </div>
        )}
      </div>
    </div>
  );
};
