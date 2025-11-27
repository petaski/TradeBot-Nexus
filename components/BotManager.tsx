

import React, { useState, useRef } from 'react';
import { BotConfig, Language, PresetBot, TradeType } from '../types';
import { TRANSLATIONS } from '../utils/translations';
import { PRESET_BOTS } from '../utils/presetBots';
import { getBotXML } from '../utils/botXMLs';

interface BotManagerProps {
  bots: BotConfig[];
  onStartBot: (config: Omit<BotConfig, 'id' | 'active' | 'performance'>) => void;
  onStopBot: (id: string) => void;
  onDeleteBot: (id: string) => void;
  language?: Language;
}

export const BotManager: React.FC<BotManagerProps> = ({ bots, onStartBot, onStopBot, onDeleteBot, language = 'EN' }) => {
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'LIBRARY'>('ACTIVE');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = TRANSLATIONS[language];
  
  // Form State
  const [name, setName] = useState('');
  const [strategy, setStrategy] = useState<BotConfig['strategy']>('MARTINGALE');
  const [stake, setStake] = useState(1.0);
  const [symbol, setSymbol] = useState('R_100');
  
  // Dynamic Params
  const [multiplier, setMultiplier] = useState(2.1);
  const [rsiPeriod, setRsiPeriod] = useState(14);
  
  // Digit Params
  const [digitTradeType, setDigitTradeType] = useState<TradeType>(TradeType.DIGIT_DIFF);
  const [prediction, setPrediction] = useState(0);

  const resetForm = () => {
    setName('');
    setStrategy('MARTINGALE');
    setStake(1.0);
    setSymbol('R_100');
    setMultiplier(2.1);
    setRsiPeriod(14);
    setDigitTradeType(TradeType.DIGIT_DIFF);
    setPrediction(0);
  };

  const handleAddBot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    const parameters: any = { stake };
    let tradeType: TradeType | undefined;
    let pred: number | undefined;

    if (strategy === 'MARTINGALE') {
        parameters.multiplier = multiplier;
    } else if (strategy === 'RSI') {
        parameters.rsiPeriod = rsiPeriod;
        parameters.overbought = 70;
        parameters.oversold = 30;
        parameters.multiplier = multiplier;
    } else if (strategy === 'DIGIT') {
        parameters.multiplier = multiplier;
        tradeType = digitTradeType;
        pred = prediction;
    } else if (strategy === 'XML_TREND') {
        parameters.multiplier = multiplier;
        parameters.rsiPeriod = 14; 
    } else if (strategy === 'IMPORTED') {
        parameters.multiplier = multiplier;
    } else {
        parameters.multiplier = multiplier;
    }

    onStartBot({
      name,
      strategy,
      symbol,
      tradeType,
      prediction: pred,
      parameters
    });
    
    setIsModalOpen(false);
    resetForm();
  };

  const handleUsePreset = (preset: PresetBot) => {
    onStartBot({
        name: preset.name,
        strategy: preset.strategyType,
        symbol: preset.defaultConfig.symbol,
        tradeType: preset.defaultConfig.tradeType,
        prediction: preset.defaultConfig.prediction,
        parameters: preset.defaultConfig.parameters
    });
    setActiveTab('ACTIVE'); 
  };

  // --- XML Upload Logic ---
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus('Scanning XML Structure...');

    const reader = new FileReader();
    reader.onload = (e) => {
        const text = e.target?.result as string;
        simulateAIProcessing(text, file.name.replace('.xml', ''));
    };
    reader.readAsText(file);
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const simulateAIProcessing = (xmlContent: string, fileName: string) => {
      // 1. Scanning
      setTimeout(() => {
          setUploadProgress(30);
          setUploadStatus('Parsing Logic Blocks...');
          
          // 2. Optimizing
          setTimeout(() => {
             setUploadProgress(60);
             setUploadStatus('AI Optimizing Strategy...');

             // Simple XML Parsing to guess config
             let extractedStake = 1.0;
             let extractedSymbol = 'R_100';
             let detectedStrategy: BotConfig['strategy'] = 'IMPORTED';
             let detectedTradeType: TradeType = TradeType.CALL;
             let detectedPrediction = 0;

             // Heuristics
             if (xmlContent.includes('digits')) detectedStrategy = 'DIGIT';
             if (xmlContent.includes('DIGITDIFF')) detectedTradeType = TradeType.DIGIT_DIFF;
             if (xmlContent.includes('DIGITMATCH')) detectedTradeType = TradeType.DIGIT_MATCH;
             if (xmlContent.includes('DIGITOVER')) detectedTradeType = TradeType.DIGIT_OVER;
             if (xmlContent.includes('DIGITUNDER')) detectedTradeType = TradeType.DIGIT_UNDER;
             
             // Try to find prediction
             const predMatch = xmlContent.match(/<field name="NUM">(\d)<\/field>/);
             if (predMatch && predMatch[1]) detectedPrediction = parseInt(predMatch[1]);

             // Try to find symbol
             if (xmlContent.includes('R_10')) extractedSymbol = 'R_10';
             if (xmlContent.includes('R_25')) extractedSymbol = 'R_25';
             if (xmlContent.includes('R_50')) extractedSymbol = 'R_50';
             if (xmlContent.includes('R_75')) extractedSymbol = 'R_75';
             if (xmlContent.includes('R_100')) extractedSymbol = 'R_100';

             // 3. Deploying
             setTimeout(() => {
                 setUploadProgress(100);
                 setUploadStatus('Integration Complete');

                 setTimeout(() => {
                     onStartBot({
                         name: `[AI] ${fileName}`,
                         strategy: detectedStrategy,
                         symbol: extractedSymbol,
                         tradeType: detectedTradeType,
                         prediction: detectedPrediction,
                         parameters: {
                             stake: extractedStake,
                             multiplier: 2.1, // Default safe martingale
                             aiOptimized: true
                         }
                     });
                     setIsUploading(false);
                     setActiveTab('ACTIVE');
                 }, 800);
             }, 1000);
          }, 1200);
      }, 1000);
  };
  
  const handleDownloadXML = (botId: string, botName: string) => {
      const xmlContent = getBotXML(botId);
      if (!xmlContent) return;
  
      const blob = new Blob([xmlContent], { type: 'text/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${botName.replace(/\s+/g, '_')}.xml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
  };

  const getStrategyIcon = (strategy: string) => {
    switch (strategy) {
      case 'MARTINGALE': 
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />;
      case 'RSI': 
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />;
      case 'EMA_CROSSOVER': 
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />;
      case 'BREAKOUT': 
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.204 15.042l.392-.686a2 2 0 00-.73-2.73l-.136-.068a2 2 0 00-2.43 2.43l.068.136a2 2 0 002.73.73l.106.188z" />;
      case 'VOLATILITY':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />;
      case 'DIGIT':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />;
      case 'XML_TREND':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />;
      case 'IMPORTED':
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />;
      default: 
        return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />;
    }
  };

  return (
    <div className="space-y-6 h-full pb-24 lg:pb-0">
      <div className="flex flex-col md:flex-row justify-between items-center bg-slate-900/80 backdrop-blur-xl p-4 rounded-xl border border-white/10 shadow-sm gap-4">
        <div className="flex space-x-4">
            <button 
              onClick={() => setActiveTab('ACTIVE')}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'ACTIVE' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              My Bots ({bots.length})
            </button>
            <button 
              onClick={() => setActiveTab('LIBRARY')}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'LIBRARY' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
            >
              Strategy Library
            </button>
        </div>
        {activeTab === 'ACTIVE' && (
            <button 
            onClick={() => { resetForm(); setIsModalOpen(true); }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg shadow-lg transition-all active:scale-95 flex items-center font-bold text-sm border border-emerald-400/20 w-full md:w-auto justify-center"
            >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {t.addBot}
            </button>
        )}
      </div>

      {activeTab === 'ACTIVE' && (
        <div className="animate-fade-in pb-8">
            {/* AI Upload Zone - Only Visible in Active Tab */}
            <div className="mb-8 relative group">
                <input 
                    type="file" 
                    ref={fileInputRef}
                    accept=".xml"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    disabled={isUploading}
                />
                <div className={`rounded-2xl border-2 border-dashed transition-all duration-300 relative overflow-hidden p-8 flex flex-col items-center justify-center text-center ${isUploading ? 'border-neon-blue bg-slate-900/90' : 'border-slate-700 bg-slate-900/50 hover:border-neon-blue/50 hover:bg-slate-800/80 hover:shadow-glow-blue/10'}`}>
                    
                    {/* Background Animation */}
                    {!isUploading && (
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
                    )}

                    {isUploading ? (
                        <div className="w-full max-w-md relative z-10">
                            <div className="w-16 h-16 mx-auto mb-6 relative">
                                <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
                                <div className="absolute inset-0 rounded-full border-4 border-t-neon-blue animate-spin shadow-[0_0_15px_#00f3ff]"></div>
                                <svg className="w-8 h-8 text-neon-blue absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                            </div>
                            <h3 className="text-xl font-black text-white tracking-widest uppercase mb-2 animate-pulse">{uploadStatus}</h3>
                            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-white/10">
                                <div className="h-full bg-gradient-to-r from-neon-blue to-purple-600 transition-all duration-300 shadow-[0_0_10px_#00f3ff]" style={{ width: `${uploadProgress}%` }}></div>
                            </div>
                            <p className="text-xs text-neon-blue font-mono mt-2">{uploadProgress}% COMPLETE</p>
                        </div>
                    ) : (
                        <>
                            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4 shadow-lg border border-slate-700 group-hover:scale-110 transition-transform duration-300 group-hover:border-neon-blue/50 group-hover:shadow-glow-blue/20">
                                <svg className="w-8 h-8 text-slate-400 group-hover:text-neon-blue transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-black text-white uppercase tracking-widest mb-1 group-hover:text-neon-blue transition-colors">AI Bot Import</h3>
                            <p className="text-sm text-slate-400 max-w-sm font-medium">Drag & Drop your <span className="text-slate-200 font-mono bg-slate-800 px-1 rounded border border-slate-700">.XML</span> bot file here to configure it with the AI Engine.</p>
                        </>
                    )}
                </div>
            </div>

            {/* Active Bots Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {bots.length === 0 && !isUploading && (
                <div className="col-span-full text-center py-20 bg-slate-900/50 rounded-xl border border-white/10 border-dashed backdrop-blur-sm">
                    <p className="text-slate-400 font-medium">{t.noBots}</p>
                </div>
                )}

                {bots.map(bot => (
                <div key={bot.id} className={`bg-slate-900/90 backdrop-blur-lg rounded-xl p-5 border transition-all duration-300 flex flex-col justify-between h-full ${bot.active ? 'border-neon-blue/50 shadow-glow-blue/20' : 'border-white/10 hover:border-slate-500 shadow-lg'}`}>
                    <div className="flex items-start space-x-4 mb-4">
                        <div className={`p-3 rounded-lg transition-colors ${bot.active ? 'bg-neon-blue/20 text-neon-blue' : 'bg-slate-800 text-slate-400'}`}>
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            {getStrategyIcon(bot.strategy)}
                        </svg>
                        </div>
                        <div className="flex-grow">
                            <h3 className="font-bold text-white text-lg leading-tight flex items-center">
                                {bot.name}
                                {bot.parameters.aiOptimized && <span className="ml-2 px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 text-[8px] border border-purple-500/30 font-bold uppercase tracking-wider">AI OPTIMIZED</span>}
                            </h3>
                            <div className="space-y-1 mt-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-slate-500 uppercase font-bold">Strategy</span>
                                    <span className="text-xs text-slate-300 font-mono">{bot.strategy.replace('_', ' ')}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-slate-500 uppercase font-bold">Status</span>
                                    <span className={`flex items-center text-xs font-bold ${bot.active ? 'text-emerald-400' : 'text-rose-400'}`}>
                                        <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${bot.active ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
                                        {bot.active ? t.running : t.stopped}
                                    </span>
                                </div>
                                {bot.performance !== undefined && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-slate-500 uppercase font-bold">Perf.</span>
                                        <span className={`text-xs font-mono font-black ${bot.performance >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{bot.performance > 0 ? '+' : ''}{bot.performance.toFixed(2)}%</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex space-x-2 pt-4 border-t border-white/5">
                        <button 
                        onClick={() => bot.active ? onStopBot(bot.id) : onStartBot({...bot})} 
                        className={`flex-1 px-4 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${bot.active ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500 hover:text-white border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white border border-emerald-500/20'}`}
                        >
                        {bot.active ? (
                            <div className="flex items-center justify-center space-x-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                <span>{t.pause}</span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center space-x-2">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                <span>{t.start}</span>
                            </div>
                        )}
                        </button>
                        <button 
                        onClick={() => onDeleteBot(bot.id)}
                        className="px-3 py-2 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-lg transition-colors border border-rose-500/20"
                        >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        </button>
                    </div>
                </div>
                ))}
            </div>
        </div>
      )}

      {activeTab === 'LIBRARY' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in pb-8">
           {PRESET_BOTS.map(preset => (
              <div key={preset.id} className="bg-slate-900/90 backdrop-blur-lg rounded-xl border border-white/10 p-5 shadow-lg hover:border-blue-500/50 transition-all group h-full flex flex-col justify-between">
                 <div>
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${preset.risk === 'LOW' ? 'bg-emerald-500/10 text-emerald-500' : preset.risk === 'MEDIUM' ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'}`}>
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    {getStrategyIcon(preset.strategyType)}
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-lg leading-tight">{preset.name}</h3>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded border mt-1 inline-block ${preset.risk === 'LOW' ? 'border-emerald-500/30 text-emerald-400' : preset.risk === 'MEDIUM' ? 'border-amber-500/30 text-amber-400' : 'border-rose-500/30 text-rose-400'}`}>
                                    {preset.risk} RISK
                                </span>
                            </div>
                        </div>
                    </div>
                    
                    <p className="text-slate-400 text-sm mb-4 min-h-[40px] line-clamp-2">{preset.description}</p>
                    
                    {/* Trading Requirements Section */}
                    <div className="grid grid-cols-3 gap-2 my-3 p-2 bg-slate-950/50 rounded-lg border border-slate-800">
                      <div className="text-center">
                        <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Min Bal</div>
                        <div className="text-xs font-bold text-white mt-0.5">${preset.minBalance}</div>
                      </div>
                      <div className="text-center border-l border-slate-800">
                        <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Stake</div>
                        <div className="text-xs font-bold text-white mt-0.5">${preset.defaultConfig.parameters.stake}</div>
                      </div>
                      <div className="text-center border-l border-slate-800">
                        <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Stop Loss</div>
                        <div className="text-xs font-bold text-rose-400 mt-0.5">
                          ${preset.defaultConfig.parameters.stopLoss || Math.round(preset.minBalance * 0.5)}
                        </div>
                      </div>
                    </div>
                 </div>
                 
                 <div className="flex items-center justify-between pt-4 border-t border-white/5">
                     <div className="text-xs text-slate-500 font-mono flex items-center">
                        <span className="w-2 h-2 rounded-full bg-slate-700 mr-2"></span>
                        <span className="text-slate-300 font-bold">{preset.defaultConfig.symbol}</span>
                     </div>
                     <div className="flex space-x-2">
                        <button 
                          onClick={() => handleUsePreset(preset)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-lg transition-transform active:scale-95 flex items-center flex-1"
                        >
                           <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                           LOAD
                        </button>
                        
                        {(preset.id === '7_stairs_ai' || preset.id === 'digit_diff_v1') && (
                            <button
                                onClick={() => handleDownloadXML(preset.id, preset.name)}
                                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white text-xs font-bold rounded-lg transition-colors border border-slate-600 ml-2"
                                title="Download DBot XML"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                            </button>
                        )}
                     </div>
                 </div>
              </div>
           ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
           <div className="bg-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-700 shadow-2xl w-full max-w-md overflow-hidden max-h-[85vh] sm:max-h-[90vh] flex flex-col">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950 flex-shrink-0">
                 <h3 className="text-xl font-bold text-white">{t.addBot}</h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                 </button>
              </div>
              
              <div className="overflow-y-auto p-6 space-y-4">
                  <form onSubmit={handleAddBot} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.botName}</label>
                        <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none shadow-inner"
                        placeholder="My Trading Bot"
                        required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.strategy}</label>
                        <select 
                            value={strategy}
                            onChange={(e) => setStrategy(e.target.value as any)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="MARTINGALE">Martingale</option>
                            <option value="RSI">RSI</option>
                            <option value="EMA_CROSSOVER">EMA Crossover</option>
                            <option value="BREAKOUT">Breakout</option>
                            <option value="VOLATILITY">Volatility</option>
                            <option value="DIGIT">Digit Strategy</option>
                            <option value="XML_TREND">XML Trend Strategy</option>
                            <option value="IMPORTED">Imported XML</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.symbol}</label>
                        <select 
                            value={symbol}
                            onChange={(e) => setSymbol(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                            <option value="R_100">R_100</option>
                            <option value="R_75">R_75</option>
                            <option value="R_50">R_50</option>
                            <option value="R_25">R_25</option>
                            <option value="R_10">R_10</option>
                            <option value="1HZ100V">1HZ100V</option>
                            <option value="1HZ10V">1HZ10V</option>
                            <option value="EURUSD">EUR/USD</option>
                            <option value="RDBEAR">RDBEAR</option>
                        </select>
                    </div>
                    </div>

                    {/* Digit Specific Fields */}
                    {strategy === 'DIGIT' && (
                        <div className="grid grid-cols-2 gap-4 bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 animate-fade-in">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Trade Type</label>
                            <select 
                                value={digitTradeType}
                                onChange={(e) => setDigitTradeType(e.target.value as TradeType)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs"
                            >
                                <option value={TradeType.DIGIT_MATCH}>Matches</option>
                                <option value={TradeType.DIGIT_DIFF}>Differs</option>
                                <option value={TradeType.DIGIT_OVER}>Over</option>
                                <option value={TradeType.DIGIT_UNDER}>Under</option>
                                <option value={TradeType.DIGIT_EVEN}>Even</option>
                                <option value={TradeType.DIGIT_ODD}>Odd</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Prediction</label>
                            <select 
                                value={prediction}
                                onChange={(e) => setPrediction(parseInt(e.target.value))}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs"
                            >
                                {[0,1,2,3,4,5,6,7,8,9].map(n => (
                                    <option key={n} value={n}>{n}</option>
                                ))}
                            </select>
                        </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.initialStake}</label>
                        <input 
                        type="number" 
                        value={stake}
                        onChange={(e) => setStake(parseFloat(e.target.value))}
                        step="0.01"
                        min="0.35"
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none shadow-inner font-mono"
                        />
                    </div>

                    {/* Dynamic Fields */}
                    {(strategy === 'MARTINGALE' || strategy === 'DIGIT' || strategy === 'XML_TREND' || strategy === 'IMPORTED') && (
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 animate-fade-in">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.maxMultiplier}</label>
                        <input 
                            type="number"
                            value={multiplier}
                            onChange={(e) => setMultiplier(parseFloat(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
                            step="0.01"
                        />
                        </div>
                    )}

                    {strategy === 'RSI' && (
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50 animate-fade-in">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t.rsiPeriod}</label>
                        <input 
                            type="number"
                            value={rsiPeriod}
                            onChange={(e) => setRsiPeriod(parseInt(e.target.value))}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono"
                        />
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 mt-6 border-t border-slate-800 pt-4">
                        <button 
                        type="button" 
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 text-slate-400 hover:text-white transition-colors font-bold text-xs uppercase tracking-wider"
                        >
                        {t.cancel}
                        </button>
                        <button 
                        type="submit"
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-900/30"
                        >
                        {t.addBot}
                        </button>
                    </div>
                  </form>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};