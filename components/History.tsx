import React, { useState, useMemo } from 'react';
import { Trade, Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface HistoryProps {
  trades: Trade[];
  language?: Language;
}

type FilterType = 'ALL' | 'WON' | 'LOST';

const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleDateString();
};

export const History: React.FC<HistoryProps> = ({ trades, language = 'EN' }) => {
  const [filter, setFilter] = useState<FilterType>('ALL');
  const t = TRANSLATIONS[language];

  const filteredTrades = useMemo(() => {
      return trades.filter(trade => {
          if (filter === 'ALL') return true;
          if (filter === 'WON') return trade.profit && trade.profit > 0;
          if (filter === 'LOST') return trade.profit && trade.profit <= 0;
          return true;
      }).slice().reverse(); // Recent first
  }, [trades, filter]);

  const stats = useMemo(() => {
      const total = filteredTrades.length;
      const profit = filteredTrades.reduce((acc, t) => acc + (t.profit || 0), 0);
      const wins = filteredTrades.filter(t => (t.profit || 0) > 0).length;
      const winRate = total > 0 ? (wins / total * 100) : 0;
      return { total, profit, winRate };
  }, [filteredTrades]);

  return (
    <div className="bg-slate-900/90 backdrop-blur-xl rounded-xl border border-white/10 shadow-2xl overflow-hidden h-full flex flex-col animate-fade-in mb-24 lg:mb-0">
      
      {/* Header with Stats & Filters */}
      <div className="p-5 border-b border-white/10 bg-slate-950/50 z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h3 className="text-xl font-bold text-white flex items-center">
                <svg className="w-5 h-5 mr-2 text-neon-blue" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                {t.tradeHistory}
            </h3>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs mt-1 text-slate-400 font-mono">
               <span>Count: <strong className="text-white">{stats.total}</strong></span>
               <span>P/L: <strong className={stats.profit >= 0 ? "text-emerald-400" : "text-rose-400"}>${stats.profit.toFixed(2)}</strong></span>
               <span>Win Rate: <strong className="text-blue-400">{stats.winRate.toFixed(1)}%</strong></span>
            </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
             {/* Filters */}
             <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700 flex-shrink-0">
                {(['ALL', 'WON', 'LOST'] as FilterType[]).map(f => (
                    <button
                       key={f}
                       onClick={() => setFilter(f)}
                       className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${filter === f ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                    >
                       {f === 'WON' ? 'WINS' : f === 'LOST' ? 'LOSSES' : 'ALL'}
                    </button>
                ))}
             </div>
             
             <button className="p-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg border border-slate-600 transition-colors flex-shrink-0" title="Download CSV">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
             </button>
        </div>
      </div>
      
      {/* Pro Table Layout */}
      <div className="flex-grow overflow-auto custom-scrollbar bg-slate-900/50 relative">
         <table className="w-full text-left border-collapse min-w-[600px]">
             <thead className="bg-slate-950 sticky top-0 z-10 shadow-sm">
                <tr>
                   <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/10">Time</th>
                   <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/10">ID</th>
                   <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/10">Symbol</th>
                   <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/10 text-center">Type</th>
                   <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/10 text-right">Entry</th>
                   <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/10 text-right">Stake</th>
                   <th className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-white/10 text-right">Profit</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-white/5 text-sm">
                {filteredTrades.map((trade) => {
                    const isWin = (trade.profit || 0) > 0;
                    const isLoss = (trade.profit || 0) < 0;
                    const isOpen = trade.status === 'OPEN';
                    
                    return (
                       <tr key={trade.id} className="hover:bg-white/5 transition-colors group">
                          <td className="px-4 py-3 text-slate-400 font-mono text-xs">
                             <div className="text-white font-bold">{formatTime(trade.timestamp)}</div>
                             <div className="text-[9px] opacity-60">{formatDate(trade.timestamp)}</div>
                          </td>
                          <td className="px-4 py-3 text-slate-500 font-mono text-xs">#{trade.id}</td>
                          <td className="px-4 py-3 text-white font-bold">{trade.symbol}</td>
                          <td className="px-4 py-3 text-center">
                             <span className={`px-2 py-1 rounded text-[10px] font-bold border ${
                                 trade.type === 'CALL' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                                 trade.type === 'PUT' ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' :
                                 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                             }`}>
                                {trade.type}
                             </span>
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-slate-300">{trade.entryPrice.toFixed(4)}</td>
                          <td className="px-4 py-3 text-right font-mono text-white font-bold">${trade.amount.toFixed(2)}</td>
                          <td className="px-4 py-3 text-right font-mono font-bold">
                             {isOpen ? (
                                <span className="text-blue-400 animate-pulse">RUNNING</span>
                             ) : (
                                <span className={`${isWin ? 'text-emerald-400' : isLoss ? 'text-rose-500' : 'text-slate-400'} ${isWin ? 'drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]' : ''}`}>
                                    {trade.profit && trade.profit > 0 ? '+' : ''}{trade.profit?.toFixed(2)}
                                </span>
                             )}
                          </td>
                       </tr>
                    );
                })}
             </tbody>
         </table>

        {filteredTrades.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 min-h-[200px]">
                <svg className="w-16 h-16 mb-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <p className="text-lg font-medium">No trade records found</p>
            </div>
        )}
      </div>
    </div>
  );
};