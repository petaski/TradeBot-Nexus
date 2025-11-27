import React, { useState } from 'react';
import { Language } from '../types';
import { TRANSLATIONS } from '../utils/translations';

interface SettingsProps {
  apiToken: string;
  onLogout: () => void;
  onClearData: () => void;
  language?: Language;
}

type SettingsTab = 'GENERAL' | 'TRADING' | 'SECURITY' | 'DATA';

const ToggleSwitch: React.FC<{ label: string; enabled: boolean; onChange: (v: boolean) => void; description?: string }> = ({ label, enabled, onChange, description }) => (
  <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors px-2 -mx-2 rounded-lg">
    <div>
      <h4 className="text-sm font-bold text-white">{label}</h4>
      {description && <p className="text-xs text-slate-500 mt-0.5 max-w-md">{description}</p>}
    </div>
    <button 
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-neon-blue focus:ring-offset-2 focus:ring-offset-slate-900 ${enabled ? 'bg-neon-blue' : 'bg-slate-700'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);

const InputField: React.FC<{ label: string; value: string | number; onChange: (v: any) => void; type?: string; prefix?: string; description?: string }> = ({ label, value, onChange, type = "text", prefix, description }) => (
  <div className="mb-5">
    <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">{label}</label>
    <div className="relative">
      {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">{prefix}</span>}
      <input 
        type={type} 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className={`w-full bg-slate-950 border border-slate-700 rounded-lg py-2.5 text-sm text-white focus:ring-2 focus:ring-neon-blue focus:border-transparent outline-none transition-all font-mono ${prefix ? 'pl-8' : 'px-4'}`}
      />
    </div>
    {description && <p className="text-[10px] text-slate-500 mt-1">{description}</p>}
  </div>
);

export const Settings: React.FC<SettingsProps> = ({ apiToken, onLogout, onClearData, language = 'EN' }) => {
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<SettingsTab>('GENERAL');
  
  // Mock State for UI
  const [soundEnabled, setSoundEnabled] = useState(localStorage.getItem('tradebot_sound_enabled') !== 'false');
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [autoAnalysis, setAutoAnalysis] = useState(true);
  
  const [defaultStake, setDefaultStake] = useState(10);
  const [defaultDuration, setDefaultDuration] = useState(5);
  
  const [showToken, setShowToken] = useState(false);

  const renderSidebarItem = (id: SettingsTab, label: string, icon: React.ReactNode) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all mb-2 group ${
        activeTab === id 
          ? 'bg-gradient-to-r from-neon-blue to-blue-600 text-black shadow-glow-blue border border-neon-blue/50' 
          : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
      }`}
    >
      <div className={`${activeTab === id ? 'text-black' : 'text-slate-500 group-hover:text-neon-blue transition-colors'}`}>
        {icon}
      </div>
      <span className={`font-bold text-sm tracking-wide ${activeTab === id ? 'text-black' : ''}`}>{label}</span>
    </button>
  );

  return (
    <div className="min-h-full flex flex-col lg:flex-row gap-6 animate-fade-in pb-24 lg:pb-8">
      
      {/* Sidebar */}
      <div className="w-full lg:w-72 flex-shrink-0 lg:h-full">
         <div className="bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-xl p-4 h-auto lg:h-full flex flex-col">
            <div className="mb-4 lg:mb-8 px-2 flex items-center pt-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-blue to-purple-600 flex items-center justify-center shadow-lg mr-3">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <div>
                  <h2 className="text-lg font-black text-white leading-tight tracking-tight">SETTINGS</h2>
                  <p className="text-[10px] text-neon-blue font-bold uppercase tracking-wider">Control Panel</p>
                </div>
            </div>

            <nav className="space-y-1 lg:flex-grow grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-0">
              {renderSidebarItem('GENERAL', 'General', <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>)}
              {renderSidebarItem('TRADING', 'Trading Prefs', <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>)}
              {renderSidebarItem('SECURITY', 'Security & API', <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>)}
              {renderSidebarItem('DATA', 'Data & Reset', <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>)}
            </nav>
            
            <div className="mt-4 lg:mt-auto lg:pt-6 border-t border-white/5 text-center hidden lg:block">
                <p className="text-[10px] text-slate-600">Version 2.4.0-Pro</p>
            </div>
         </div>
      </div>

      {/* Main Panel */}
      <div className="flex-grow bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col relative h-auto min-h-[400px]">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-blue via-purple-500 to-neon-blue"></div>
        
        <div className="p-4 lg:p-8 overflow-y-auto custom-scrollbar flex-grow">
            
            {activeTab === 'GENERAL' && (
                <div className="space-y-8 animate-slide-up max-w-3xl mx-auto">
                   <section>
                      <h4 className="text-xs font-bold text-neon-blue uppercase tracking-wider mb-6 border-b border-white/10 pb-2">User Profile</h4>
                      <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 mb-8 bg-slate-950/50 p-4 rounded-xl border border-white/5">
                          <div className="w-20 h-20 rounded-full bg-slate-700 border-4 border-slate-600 flex items-center justify-center relative group cursor-pointer overflow-hidden shadow-lg flex-shrink-0">
                             <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                             <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-[10px] text-white font-bold uppercase">Change</span>
                             </div>
                          </div>
                          <div className="text-center sm:text-left">
                             <h3 className="text-xl font-bold text-white">Trader Account</h3>
                             <p className="text-sm text-slate-400">Pro Member • ID: 894231</p>
                             <div className="mt-2 flex justify-center sm:justify-start space-x-2">
                                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 rounded text-[10px] font-bold uppercase">Verified</span>
                                <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 border border-blue-500/30 rounded text-[10px] font-bold uppercase">Tier 2</span>
                             </div>
                          </div>
                      </div>
                   
                      <h4 className="text-xs font-bold text-neon-blue uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Interface & Sound</h4>
                      <div className="space-y-1">
                          <ToggleSwitch 
                            label="Sound Effects" 
                            description="Play high-tech audio cues for trades and alerts."
                            enabled={soundEnabled} 
                            onChange={(v) => { setSoundEnabled(v); localStorage.setItem('tradebot_sound_enabled', String(v)); }} 
                          />
                          <ToggleSwitch 
                            label="Dark Mode" 
                            description="Optimized high-contrast dark theme."
                            enabled={darkMode} 
                            onChange={setDarkMode} 
                          />
                      </div>
                   </section>
                </div>
            )}

            {activeTab === 'TRADING' && (
                <div className="space-y-8 animate-slide-up max-w-3xl mx-auto">
                    <section>
                        <h4 className="text-xs font-bold text-neon-blue uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Defaults</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField 
                                label="Default Stake" 
                                value={defaultStake} 
                                onChange={setDefaultStake} 
                                type="number" 
                                prefix="$"
                            />
                            <InputField 
                                label="Default Duration (Ticks)" 
                                value={defaultDuration} 
                                onChange={setDefaultDuration} 
                                type="number" 
                            />
                        </div>
                    </section>

                    <section>
                        <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Risk Controls</h4>
                        <div className="bg-amber-500/5 rounded-xl border border-amber-500/20 p-5 space-y-4">
                             <ToggleSwitch 
                                label="Auto-Stop on Max Loss" 
                                description="Stop all active bots if session loss limit is hit."
                                enabled={true} 
                                onChange={() => {}} 
                            />
                             <InputField 
                                label="Max Daily Loss Limit" 
                                value={100} 
                                onChange={() => {}} 
                                type="number" 
                                prefix="$"
                            />
                        </div>
                    </section>
                </div>
            )}

            {activeTab === 'SECURITY' && (
                <div className="space-y-8 animate-slide-up max-w-3xl mx-auto">
                    <section>
                       <h4 className="text-xs font-bold text-neon-blue uppercase tracking-wider mb-4 border-b border-white/10 pb-2">API Connection</h4>
                       <div className="bg-slate-900 rounded-xl border border-slate-700 p-6 shadow-inner">
                           <div className="relative">
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Active Token</label>
                              <div className="flex">
                                 <input 
                                    type={showToken ? "text" : "password"} 
                                    value={apiToken} 
                                    readOnly
                                    className="w-full bg-slate-800 border border-slate-600 rounded-l-lg pl-4 pr-10 py-2 text-slate-300 font-mono text-sm focus:outline-none"
                                 />
                                 <button 
                                   onClick={() => setShowToken(!showToken)}
                                   className="bg-slate-700 border border-l-0 border-slate-600 rounded-r-lg px-3 text-slate-400 hover:text-white transition-colors"
                                 >
                                    {showToken ? "Hide" : "Show"}
                                 </button>
                              </div>
                           </div>
                           <div className="mt-4 text-right">
                              <button 
                                onClick={onLogout}
                                className="px-4 py-2 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/30 rounded-lg text-xs font-bold transition-all"
                              >
                                Disconnect API
                              </button>
                           </div>
                       </div>
                    </section>
                </div>
            )}

            {activeTab === 'DATA' && (
                <div className="space-y-8 animate-slide-up max-w-3xl mx-auto">
                   <div className="bg-rose-500/5 rounded-xl border border-rose-500/20 p-6 text-center h-64 flex flex-col justify-center items-center">
                      <h4 className="text-rose-500 font-bold mb-2 text-lg">Danger Zone</h4>
                      <p className="text-xs text-slate-400 mb-6 max-w-sm">Permanently delete all trade history and bot configurations. This action cannot be undone.</p>
                      <button 
                        onClick={onClearData}
                        className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-xs shadow-lg shadow-rose-900/20 transition-all uppercase tracking-widest"
                      >
                         FACTORY RESET APP
                      </button>
                   </div>
                </div>
            )}

        </div>
      </div>
    </div>
  );
};