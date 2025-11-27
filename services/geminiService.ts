import { GoogleGenAI, Type } from "@google/genai";
import { MarketData, TechnicalIndicators, AIAnalysisResult } from "../types";

// Helper to format data for the prompt
const formatMarketData = (data: MarketData[]): string => {
  return data.slice(-20).map(d => `Time: ${d.time}, Price: ${d.price.toFixed(4)}`).join('\n');
};

export const analyzeMarketWithGemini = async (
  symbol: string, 
  recentData: MarketData[],
  indicators: TechnicalIndicators
): Promise<AIAnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const dataString = formatMarketData(recentData);
  
  const prompt = `
    You are an expert financial market analyst. Analyze the following recent market data for ${symbol}.
    
    Technical Indicators (Calculated):
    - Trend: ${indicators.trend}
    - RSI (14): ${indicators.rsi.toFixed(2)}
    - MACD: ${indicators.macd.macd.toFixed(5)}
    - Signal: ${indicators.macd.signal.toFixed(5)}
    - SMA (20): ${indicators.sma20.toFixed(4)}
    - SMA (50): ${indicators.sma50.toFixed(4)}

    Recent Price History (Last 20 ticks):
    ${dataString}
    
    Determine the immediate short-term trend based on the provided indicators and price action.
    Provide a sentiment (BULLISH, BEARISH, NEUTRAL), a confidence score (0-100), a suggested action (BUY, SELL, HOLD), and a brief reasoning.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING, enum: ["BULLISH", "BEARISH", "NEUTRAL"] },
            confidence: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            suggestedAction: { type: Type.STRING, enum: ["BUY", "SELL", "HOLD"] }
          },
          required: ["sentiment", "confidence", "reasoning", "suggestedAction"]
        }
      }
    });

    return JSON.parse(response.text || "{}") as AIAnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      sentiment: "NEUTRAL",
      confidence: 0,
      reasoning: "Analysis failed due to API error.",
      suggestedAction: "HOLD"
    };
  }
};