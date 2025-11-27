import React from 'react';

export const HeroSection: React.FC = () => {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 mb-12 animate-fade-in relative z-20">
      
      {/* Ambient Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl bg-neon-blue/10 blur-[120px] rounded-full pointer-events-none z-0"></div>

      {/* Hero Title */}
      <div className="text-center mb-16 relative z-10">
         <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-white tracking-tighter mb-6 drop-shadow-[0_0_25px_rgba(0,243,255,0.5)] leading-tight">
            <span className="inline-block animate-float" style={{ animationDelay: '0s' }}>MASTER</span>{' '}
            <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-white via-neon-blue to-white animate-shimmer bg-[length:200%_auto] drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
               THE MARKETS
            </span>
         </h1>
         <p className="text-blue-100 text-base md:text-lg lg:text-2xl max-w-3xl mx-auto font-medium leading-relaxed tracking-wide drop-shadow-lg px-4">
            Experience <span className="text-neon-blue font-bold shadow-neon-blue drop-shadow-[0_0_8px_#00f3ff]">Quantum-Grade</span> automated trading powered by next-generation AI.
         </p>
      </div>

      {/* Feature Cards with Real Imagery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        
        {/* Card 1: Advanced Trading */}
        <div className="relative group h-80 rounded-3xl overflow-hidden border border-white/10 hover:border-neon-blue/60 transition-all duration-500 shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_50px_rgba(0,243,255,0.2)]">
           <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
           <img 
             src="https://images.unsplash.com/photo-1611974765270-ca1258634369?q=80&w=1000&auto=format&fit=crop" 
             alt="Forex Trading Dashboard" 
             className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000 ease-out"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent z-20"></div>
           
           {/* Shine Effect */}
           <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:animate-shimmer pointer-events-none z-30"></div>

           <div className="absolute bottom-0 left-0 p-8 z-30 w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
              <div className="w-14 h-14 mb-4 rounded-2xl bg-neon-blue/20 backdrop-blur-xl flex items-center justify-center border border-neon-blue/40 shadow-[0_0_20px_rgba(0,243,255,0.4)] group-hover:scale-110 transition-transform">
                 <svg className="w-8 h-8 text-neon-blue filter drop-shadow-[0_0_5px_#fff]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
              </div>
              <h3 className="text-2xl font-black text-white uppercase tracking-wider mb-2 drop-shadow-lg">Forex & Crypto</h3>
              <p className="text-sm text-blue-200 font-semibold leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                 Zero-latency execution on major pairs with institutional-grade precision.
              </p>
           </div>
        </div>

        {/* Card 2: AI Bots */}
        <div className="relative group h-80 rounded-3xl overflow-hidden border border-white/10 hover:border-neon-purple/60 transition-all duration-500 shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_50px_rgba(188,19,254,0.2)]">
           <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
           <img 
             src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1000&auto=format&fit=crop" 
             alt="AI Neural Network" 
             className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000 ease-out"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent z-20"></div>
           
           <div className="absolute bottom-0 left-0 p-8 z-30 w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
              <div className="w-14 h-14 mb-4 rounded-2xl bg-neon-purple/20 backdrop-blur-xl flex items-center justify-center border border-neon-purple/40 shadow-[0_0_20px_rgba(188,19,254,0.4)] group-hover:scale-110 transition-transform">
                 <svg className="w-8 h-8 text-neon-purple filter drop-shadow-[0_0_5px_#fff]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              </div>
              <h3 className="text-2xl font-black text-white uppercase tracking-wider mb-2 drop-shadow-lg">Neural Bots</h3>
              <p className="text-sm text-purple-200 font-semibold leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                 Self-adapting algorithmic strategies that evolve with market volatility.
              </p>
           </div>
        </div>

        {/* Card 3: Software Core */}
        <div className="relative group h-80 rounded-3xl overflow-hidden border border-white/10 hover:border-neon-green/60 transition-all duration-500 shadow-[0_0_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_50px_rgba(10,255,96,0.2)]">
           <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
           <img 
             src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1000&auto=format&fit=crop" 
             alt="Cybersecurity Code" 
             className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000 ease-out"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent z-20"></div>
           
           <div className="absolute bottom-0 left-0 p-8 z-30 w-full transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
              <div className="w-14 h-14 mb-4 rounded-2xl bg-neon-green/20 backdrop-blur-xl flex items-center justify-center border border-neon-green/40 shadow-[0_0_20px_rgba(10,255,96,0.4)] group-hover:scale-110 transition-transform">
                 <svg className="w-8 h-8 text-neon-green filter drop-shadow-[0_0_5px_#fff]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
              </div>
              <h3 className="text-2xl font-black text-white uppercase tracking-wider mb-2 drop-shadow-lg">Smart Core</h3>
              <p className="text-sm text-green-100 font-semibold leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                 Engineered for robustness with 99.9% uptime and military-grade encryption.
              </p>
           </div>
        </div>

      </div>
    </div>
  );
};