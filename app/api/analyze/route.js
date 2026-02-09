import { NextResponse } from 'next/server';

const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo';

// Calculate RSI
function calculateRSI(prices, period = 14) {
  if (prices.length < period) return 50;
  let gains = 0, losses = 0;
  for (let i = prices.length - period; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) gains += change;
    else losses += Math.abs(change);
  }
  const avgGain = gains / period;
  const avgLoss = losses / period;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

// Calculate MACD
function calculateMACD(prices) {
  if (prices.length < 26) return { macd: 0, signal: 0 };
  const ema12 = calculateEMA(prices, 12);
  const ema26 = calculateEMA(prices, 26);
  return { macd: ema12 - ema26, signal: 0 };
}

function calculateEMA(prices, period) {
  const k = 2 / (period + 1);
  let ema = prices[0];
  for (let i = 1; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }
  return ema;
}

// Fetch from Yahoo Finance
async function fetchYahooFinance(ticker) {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=3mo&interval=1d`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (!data.chart?.result?.[0]) throw new Error('No data found');
    
    const result = data.chart.result[0];
    const meta = result.meta;
    const quotes = result.indicators.quote[0];
    const closePrices = quotes.close.filter(p => p !== null);
    
    return {
      symbol: ticker,
      name: meta.longName || meta.shortName || ticker,
      price: meta.regularMarketPrice,
      change: meta.regularMarketPrice - meta.previousClose,
      changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100,
      volume: meta.regularMarketVolume,
      marketCap: meta.marketCap,
      high52Week: meta.fiftyTwoWeekHigh,
      low52Week: meta.fiftyTwoWeekLow,
      historicalPrices: closePrices,
      source: 'yahoo'
    };
  } catch (error) {
    throw error;
  }
}

// Calculate technical score
function calculateTechnicalScore(data) {
  let score = 50;
  score += data.changePercent * 5;
  
  if (data.high52Week && data.low52Week) {
    const position = (data.price - data.low52Week) / (data.high52Week - data.low52Week);
    score += position * 20 - 10;
  }
  
  if (data.historicalPrices?.length > 14) {
    const rsi = calculateRSI(data.historicalPrices);
    if (rsi < 30) score += 15;
    else if (rsi > 70) score -= 10;
    else if (rsi >= 40 && rsi <= 60) score += 10;
  }
  
  if (data.marketCap) {
    if (data.marketCap > 1000000000000) score += 15;
    else if (data.marketCap > 100000000000) score += 10;
    else score += 5;
  }
  
  return Math.max(0, Math.min(100, score));
}

// Calculate fundamental score
function calculateFundamentalScore(data) {
  let score = 50;
  
  if (data.pe && data.pe > 0) {
    if (data.pe < 15) score += 25;
    else if (data.pe < 25) score += 15;
    else if (data.pe < 40) score += 5;
    else score -= 10;
  }
  
  if (data.marketCap) {
    if (data.marketCap > 500000000000) score += 15;
    else if (data.marketCap > 100000000000) score += 10;
    else score += 5;
  }
  
  return Math.max(0, Math.min(100, score));
}

// Calculate sentiment score
function calculateSentimentScore(data) {
  let score = 50;
  
  if (data.changePercent > 5) score += 25;
  else if (data.changePercent > 3) score += 20;
  else if (data.changePercent > 1) score += 10;
  else if (data.changePercent > 0) score += 5;
  else if (data.changePercent < -5) score -= 25;
  else if (data.changePercent < -3) score -= 20;
  else score -= 10;
  
  if (data.high52Week && data.low52Week) {
    const position = (data.price - data.low52Week) / (data.high52Week - data.low52Week);
    if (position > 0.9) score += 15;
    else if (position < 0.2) score -= 15;
  }
  
  return Math.max(0, Math.min(100, score));
}

function getPrediction(score) {
  if (score >= 70) return 'STRONG_BUY';
  if (score >= 60) return 'BUY';
  if (score >= 45) return 'HOLD';
  if (score >= 35) return 'SELL';
  return 'STRONG_SELL';
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get('ticker')?.toUpperCase();
  
  if (!ticker) {
    return NextResponse.json({ error: 'Ticker required' }, { status: 400 });
  }
  
  try {
    const stockData = await fetchYahooFinance(ticker);
    
    const technicalScore = Math.round(calculateTechnicalScore(stockData));
    const fundamentalScore = Math.round(calculateFundamentalScore(stockData));
    const sentimentScore = Math.round(calculateSentimentScore(stockData));
    const overallScore = (technicalScore + fundamentalScore + sentimentScore) / 3;
    const prediction = getPrediction(overallScore);
    
    const rsi = stockData.historicalPrices?.length > 14 
      ? calculateRSI(stockData.historicalPrices) 
      : null;
    
    const macd = stockData.historicalPrices?.length > 26 
      ? calculateMACD(stockData.historicalPrices) 
      : null;
    
    let sma20 = null, sma50 = null;
    if (stockData.historicalPrices) {
      if (stockData.historicalPrices.length >= 20) {
        sma20 = stockData.historicalPrices.slice(-20).reduce((a, b) => a + b, 0) / 20;
      }
      if (stockData.historicalPrices.length >= 50) {
        sma50 = stockData.historicalPrices.slice(-50).reduce((a, b) => a + b, 0) / 50;
      }
    }
    
    let confidence = 65;
    if (stockData.marketCap > 500000000000) confidence += 15;
    else if (stockData.marketCap > 100000000000) confidence += 10;
    confidence = Math.min(95, Math.max(35, confidence));
    
    const keyStrengths = [];
    const keyRisks = [];
    
    if (stockData.changePercent > 2) keyStrengths.push('Strong recent momentum');
    if (stockData.marketCap > 1000000000000) keyStrengths.push('Large-cap stability');
    if (rsi && rsi < 35) keyStrengths.push('Oversold - potential buy opportunity');
    
    if (stockData.changePercent < -2) keyRisks.push('Recent price weakness');
    if (rsi && rsi > 70) keyRisks.push('Overbought conditions');
    
    while (keyStrengths.length < 3) keyStrengths.push('Established market presence');
    while (keyRisks.length < 3) keyRisks.push('Market volatility');
    
    const reasoning = `${prediction.replace('_', ' ')} rating. Price ${stockData.changePercent >= 0 ? 'up' : 'down'} ${Math.abs(stockData.changePercent).toFixed(1)}% today.`;
    
    const analysis = {
      ticker: stockData.symbol,
      companyName: stockData.name,
      currentPrice: stockData.price,
      priceChange24h: stockData.changePercent,
      volume: stockData.volume,
      marketCap: stockData.marketCap,
      technicalScore,
      fundamentalScore,
      sentimentScore,
      overallPrediction: prediction,
      confidenceLevel: confidence,
      timeHorizon: 'Medium-term (1-3 months)',
      technicalIndicators: {
        trend: stockData.changePercent > 1.5 ? 'Bullish' : stockData.changePercent < -1.5 ? 'Bearish' : 'Neutral',
        momentum: 'Moderate',
        support: stockData.price * 0.92,
        resistance: stockData.price * 1.08,
        rsi: rsi ? rsi.toFixed(2) : null,
        macd: macd ? macd.macd.toFixed(2) : null,
        sma20: sma20 ? sma20.toFixed(2) : null,
        sma50: sma50 ? sma50.toFixed(2) : null
      },
      priceTargets: {
        conservative: stockData.price * (1 + (overallScore - 50) * 0.002),
        moderate: stockData.price * (1 + (overallScore - 50) * 0.004),
        optimistic: stockData.price * (1 + (overallScore - 50) * 0.006)
      },
      keyStrengths: keyStrengths.slice(0, 3),
      keyRisks: keyRisks.slice(0, 3),
      reasoning,
      lastUpdated: new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      dataSource: stockData.source
    };
    
    return NextResponse.json(analysis);
    
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to fetch stock data', 
      message: error.message
    }, { status: 500 });
  }
}
