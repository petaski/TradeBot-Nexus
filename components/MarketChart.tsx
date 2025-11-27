import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceDot } from 'recharts';
import { MarketData, Trade } from '../types';

interface MarketChartProps {
  data: MarketData[];
  trades?: Trade[];
  height?: number | string;
  showXAxis?: boolean;
  symbol?: string;
}

// Custom Pulsing Dot Component for the Live Price
const PulsingDot = (props: any) => {
    const { cx, cy, stroke } = props;
    
    // If coordinates are invalid, don't render
    if (!cx || !cy) return null;

    return (
        <svg x={cx - 10} y={cy - 10} width={20} height={20} className="overflow-visible">
            <circle cx="10" cy="10" r="4" fill={stroke} stroke="white" strokeWidth="2">
                <animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0.8;1" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle cx="10" cy="10" r="10" fill="none" stroke={stroke} strokeWidth="1" opacity="0.5">
                <animate attributeName="r" values="4;12" dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur="1.5s" repeatCount="indefinite" />
            </circle>
        </svg>
    );
};

const CustomTick = ({ x, y, payload, fontSize = 9, fill = "#64748b" }: any) => (
    <g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={12} textAnchor="middle" fill={fill} fontSize={fontSize} fontFamily="JetBrains Mono" fontWeight="600">
            {new Date(payload.value).toLocaleTimeString([], {minute: '2-digit', second:'2-digit'})}
        </text>
    </g>
);

const CustomYTick = ({ x, y, payload, fontSize = 9, fill = "#64748b" }: any) => (
    <g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={3} textAnchor="start" fill={fill} fontSize={fontSize} fontFamily="JetBrains Mono" fontWeight="600">
            {payload.value.toFixed(2)}
        </text>
    </g>
);

export const MarketChart: React.FC<MarketChartProps> = ({ data, height = "100%", showXAxis = false, symbol }) => {
  
  // Calculate Scales - ZOOMED IN FOR "LONG CANDLE" LOOK
  const lows = data.map(d => d.low || d.price);
  const highs = data.map(d => d.high || d.price);
  const minPrice = Math.min(...lows);
  const maxPrice = Math.max(...highs);
  const padding = (maxPrice - minPrice) * 0.1; // 10% padding for better visual

  const lastPoint = data[data.length - 1];
  const lastPrice = lastPoint?.price || 0;
  
  const lineColor = "#00f3ff"; // Neon Blue for that "Brilliant" look

  if (!data || data.length === 0) {
      return (
        <div className="w-full h-full bg-transparent flex flex-col items-center justify-center space-y-4">
             <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-neon-blue animate-spin"></div>
             <div className="text-neon-blue font-mono text-xs tracking-[0.2em] animate-pulse">ESTABLISHING FEED...</div>
        </div>
      );
  }

  return (
    <div className="w-full h-full select-none relative group overflow-hidden bg-[#020408]">
      
      {/* Background Watermark */}
      {symbol && (
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[12vw] font-black text-white/[0.02] select-none pointer-events-none z-0 tracking-tighter blur-[2px]">
            {symbol}
         </div>
      )}

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
          <defs>
             <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={lineColor} stopOpacity={0.25}/>
                <stop offset="95%" stopColor={lineColor} stopOpacity={0}/>
             </linearGradient>
             <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                   <feMergeNode in="coloredBlur" />
                   <feMergeNode in="SourceGraphic" />
                </feMerge>
             </filter>
          </defs>

          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="#1e293b" 
            vertical={false} 
            strokeOpacity={0.3}
          />
          
          <XAxis 
            dataKey="timestamp" 
            type="number"
            domain={['dataMin', 'dataMax']}
            hide={!showXAxis} 
            axisLine={false}
            tickLine={false}
            tick={<CustomTick />}
            scale="time"
            minTickGap={50}
          />
          
          <YAxis 
            yAxisId="right"
            domain={[minPrice - padding, maxPrice + padding]} 
            orientation="right" 
            width={60}
            axisLine={false}
            tickLine={false}
            tick={<CustomYTick />}
            allowDecimals={true}
            mirror={true} 
          />
          
          <Tooltip 
            content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                const d = payload[0].payload;
                return (
                    <div className="bg-[#050b14]/90 backdrop-blur-xl border border-neon-blue/30 p-3 rounded-xl shadow-[0_0_20px_rgba(0,243,255,0.2)] min-w-[140px]">
                        <div className="text-[10px] text-slate-400 font-mono mb-1">{new Date(label).toLocaleTimeString()}</div>
                        <div className="text-xl font-bold text-white tracking-tight drop-shadow-md">
                           {d.price.toFixed(4)}
                        </div>
                        <div className="text-[9px] font-bold text-neon-blue uppercase mt-1">Live Price</div>
                    </div>
                );
                }
                return null;
            }}
            cursor={{ stroke: '#fff', strokeWidth: 1, strokeOpacity: 0.1, strokeDasharray: '4 4' }}
            isAnimationActive={false}
          />

          {/* Brilliant Glowing Line Area - WITH SMOOTH ANIMATION */}
          <Area 
             yAxisId="right"
             type="monotone" 
             dataKey="price" 
             stroke={lineColor} 
             strokeWidth={3}
             fill="url(#areaGradient)" 
             filter="url(#glow)"
             isAnimationActive={true}
             animationDuration={500}
             animationEasing="linear"
          />

          {/* Current Price Reference Line with Glow */}
          <ReferenceLine 
              yAxisId="right"
              y={lastPrice} 
              stroke={lineColor} 
              strokeDasharray="3 3" 
              strokeWidth={1}
              strokeOpacity={0.6}
          />

          {/* Pulsing Dot at the End (Real-time Motion) */}
          <ReferenceDot
             yAxisId="right"
             x={lastPoint?.timestamp}
             y={lastPoint?.price}
             shape={<PulsingDot stroke={lineColor} />}
             isFront={true}
          />

        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};