
import React from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface FooterProps {
  onNavigate: (view: any) => void;
  language?: Language;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, language = 'EN' }) => {
  const t = TRANSLATIONS[language];
  return (
    <footer className="mt-12 animate-fade-in pb-20 lg:pb-0">
      
      {/* Professional Risk Disclaimer */}
      <div className="mx-auto max-w-7xl mb-8 px-2">
        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-6 md:p-8 relative overflow-hidden group">
            {/* Warning Strip */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-600 to-amber-400 shadow-lg"></div>
            
            <div className="flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                </div>
                
                <div className="flex-grow">
                    <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-3 flex items-center">
                        {t.riskWarning}
                    </h3>
                    <p className="text-slate-400 text-[11px] leading-relaxed text-justify font-medium">
                       {t.riskText}
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap gap-4">
                       <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">High Risk Investment</span>
                       <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Market Volatility</span>
                       <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Not Financial Advice</span>
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="border-t border-slate-800 bg-slate-950 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center text-center">
            
              <div className="flex items-center space-x-3 mb-4">
                 <div className="w-8 h-8 bg-gradient-to-br from-neon-blue to-neon-purple rounded-lg flex items-center justify-center text-black font-bold text-xs shadow-glow-blue">TB</div>
                 <span className="text-lg font-bold text-white tracking-tight">TradeBot <span className="text-neon-blue">Nexus</span></span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed max-w-sm">
                Advanced algorithmic trading solutions powered by next-generation AI analysis. Empowering traders with precision tools and real-time market intelligence.
              </p>

            <div className="mt-8 pt-6 border-t border-slate-900 w-full text-center">
               <p className="text-[10px] text-slate-600 font-medium">© 2024 TradeBot Nexus. {t.rights}</p>
            </div>
        </div>
      </div>
    </footer>
  );
};
