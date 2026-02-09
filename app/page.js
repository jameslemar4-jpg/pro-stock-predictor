'use client';

import { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, AlertCircle, BarChart3, DollarSign, Brain, 
  Search, Moon, Sun, Star, StarOff, Plus, RefreshCw 
} from 'lucide-react';

export default function Home() {
  const [ticker, setTicker] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [watchlist, setWatchlist] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setDarkMode(localStorage.getItem('darkMode') === 'true');
      setWatchlist(JSON.parse(localStorage.getItem('watchlist') || '[]'));
    }
  }, []);
  
  const analyzeStock = async (stockTicker = ticker) => {
    const upperTicker = stockTicker.toUpperCase().trim();
    if (!upperTicker) {
      setError('Please enter a ticker');
      return;
    }
    
    setLoading(true);
    setError(null);
    setAnalysis(null);
    
    try {
      const response = await fetch(`/api/analyze?ticker=${upperTicker}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed');
      setAnalysis(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', String(newMode));
  };
  
  const toggleWatchlist = (stock) => {
    const exists = watchlist.find(s => s.ticker === stock.ticker);
    const newList = exists 
      ? watchlist.filter(s => s.ticker !== stock.ticker)
      : [...watchlist, { ticker: stock.ticker, name: stock.companyName }];
    setWatchlist(newList);
    localStorage.setItem('watchlist', JSON.stringify(newList));
  };
  
  const getPredictionColor = (pred) => {
    const colors = {
      'STRONG_BUY': darkMode ? 'text-green-400 bg-green-900/30 border-green-500' : 'text-green-600 bg-green-50 border-green-200',
      'BUY': darkMode ? 'text-green-400 bg-green-900/30 border-green-500' : 'text-green-500 bg-green-50 border-green-200',
      'HOLD': darkMode ? 'text-yellow-400 bg-yellow-900/30 border-yellow-500' : 'text-yellow-600 bg-yellow-50 border-yellow-200',
      'SELL': darkMode ? 'text-red-400 bg-red-900/30 border-red-500' : 'text-red-500 bg-red-50 border-red-200',
      'STRONG_SELL': darkMode ? 'text-red-400 bg-red-900/30 border-red-500' : 'text-red-600 bg-red-50 border-red-200'
    };
    return colors[pred] || '';
  };
  
  const getScoreColor = (score) => score >= 70 ? 'bg-green-500' : score >= 40 ? 'bg-yellow-500' : 'bg-red-500';
  
  const bg = darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900';
  const card = darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800';
  const input = darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white/20 border-white/30 text-white';
  
  return (
    <div className={`min-h-screen ${bg} p-6`}>
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Stock Analysis Pro</h1>
            <p className="text-blue-200 text-sm">Real-Time • RSI • MACD • Smart Analysis</p>
          </div>
          <button onClick={toggleDarkMode} className={`p-3 rounded ${darkMode ? 'bg-gray-700' : 'bg-white/20'} text-white`}>
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
        
        {/* Disclaimer */}
        <div className="bg-red-900/30 border border-red-500 rounded p-3 mb-4 text-red-100 text-xs">
          <AlertCircle className="inline mr-2" size={16} />
          <strong>Disclaimer:</strong> Educational only. Not financial advice. Invest responsibly.
        </div>
        
        {/* Search */}
        <div className={`${card} rounded-lg p-4 mb-4`}>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && analyzeStock()}
                placeholder="Enter ticker (AAPL, TSLA, MSFT...)"
                className={`w-full pl-10 pr-4 py-2 rounded ${input} focus:outline-none focus:ring-2 focus:ring-blue-400`}
              />
            </div>
            <button
              onClick={() => analyzeStock()}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white rounded font-semibold"
            >
              {loading ? <RefreshCw className="animate-spin" size={18} /> : 'Analyze'}
            </button>
          </div>
          {error && <div className="mt-2 text-red-400 text-xs">{error}</div>}
        </div>
        
        <div className="flex gap-4">
          {/* Main */}
          <div className="flex-1">
            {analysis && (
              <div className={`${card} rounded-lg overflow-hidden`}>
                {/* Tabs */}
                <div className="flex border-b border-gray-700">
                  {['overview', 'technical'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 px-4 py-3 font-semibold ${
                        activeTab === tab 
                          ? (darkMode ? 'bg-gray-700 text-white' : 'bg-blue-50 text-blue-600')
                          : (darkMode ? 'text-gray-400' : 'text-gray-600')
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>
                
                <div className="p-6">
                  {activeTab === 'overview' && (
                    <div>
                      {/* Header */}
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-bold">{analysis.ticker}</h2>
                            <button 
                              onClick={() => toggleWatchlist(analysis)}
                              className="text-yellow-500"
                            >
                              {watchlist.find(s => s.ticker === analysis.ticker) 
                                ? <Star fill="currentColor" size={18} /> 
                                : <StarOff size={18} />
                              }
                            </button>
                          </div>
                          <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>{analysis.companyName}</p>
                          <div className="flex items-baseline gap-2 mt-2">
                            <p className="text-2xl font-semibold">${analysis.currentPrice.toFixed(2)}</p>
                            <span className={`font-semibold ${analysis.priceChange24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                              {analysis.priceChange24h >= 0 ? '+' : ''}{analysis.priceChange24h.toFixed(2)}%
                            </span>
                          </div>
                          <p className="text-xs opacity-50 mt-1">{analysis.lastUpdated}</p>
                        </div>
                        <div className="text-right">
                          <div className={`inline-block px-3 py-1 rounded font-bold border-2 ${getPredictionColor(analysis.overallPrediction)}`}>
                            {analysis.overallPrediction.replace('_', ' ')}
                          </div>
                          <div className="text-xs mt-1">Confidence: {analysis.confidenceLevel}%</div>
                        </div>
                      </div>
                      
                      {/* Reasoning */}
                      <div className={`${darkMode ? 'bg-blue-900/30' : 'bg-blue-50'} rounded p-3 mb-6 text-sm`}>
                        {analysis.reasoning}
                      </div>
                      
                      {/* Scores */}
                      <div className="grid grid-cols-3 gap-4 mb-6">
                        {[
                          { name: 'Technical', score: analysis.technicalScore, icon: BarChart3 },
                          { name: 'Fundamental', score: analysis.fundamentalScore, icon: DollarSign },
                          { name: 'Sentiment', score: analysis.sentimentScore, icon: Brain }
                        ].map(({ name, score, icon: Icon }) => (
                          <div key={name}>
                            <div className="flex items-center gap-1 mb-2">
                              <Icon size={16} className="text-blue-500" />
                              <span className="text-sm font-semibold">{name}</span>
                            </div>
                            <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-3 overflow-hidden`}>
                              <div 
                                className={`h-full ${getScoreColor(score)} transition-all`} 
                                style={{ width: `${score}%` }} 
                              />
                            </div>
                            <div className="text-right text-xs mt-1 opacity-70">{score}/100</div>
                          </div>
                        ))}
                      </div>
                      
                      {/* Price Targets */}
                      <div className="mb-6">
                        <h3 className="font-bold mb-3">Price Targets (6 months)</h3>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { label: 'Conservative', value: analysis.priceTargets.conservative, color: 'red' },
                            { label: 'Moderate', value: analysis.priceTargets.moderate, color: 'yellow' },
                            { label: 'Optimistic', value: analysis.priceTargets.optimistic, color: 'green' }
                          ].map(({ label, value, color }) => {
                            const change = ((value / analysis.currentPrice - 1) * 100);
                            return (
                              <div key={label} className={`border border-${color}-200 rounded p-3 ${darkMode ? `bg-${color}-900/20` : `bg-${color}-50`}`}>
                                <div className={`text-xs font-semibold text-${color}-600 ${darkMode ? `text-${color}-400` : ''}`}>
                                  {label}
                                </div>
                                <div className={`text-lg font-bold text-${color}-700 ${darkMode ? `text-${color}-300` : ''}`}>
                                  ${value.toFixed(2)}
                                </div>
                                <div className="text-xs opacity-70">
                                  {change.toFixed(1)}% {change > 0 ? '↑' : '↓'}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Strengths & Risks */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h3 className="font-bold mb-2 text-green-600 flex items-center gap-1">
                            <TrendingUp size={16} /> Strengths
                          </h3>
                          <ul className="space-y-1 text-sm">
                            {analysis.keyStrengths.map((s, i) => (
                              <li key={i} className="flex gap-1">
                                <span className="text-green-500">+</span>
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="font-bold mb-2 text-red-600 flex items-center gap-1">
                            <AlertCircle size={16} /> Risks
                          </h3>
                          <ul className="space-y-1 text-sm">
                            {analysis.keyRisks.map((r, i) => (
                              <li key={i} className="flex gap-1">
                                <span className="text-red-500">!</span>
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {activeTab === 'technical' && (
                    <div>
                      <h3 className="text-lg font-bold mb-4">Technical Indicators</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {[
                          { label: 'Trend', value: analysis.technicalIndicators.trend },
                          { label: 'Momentum', value: analysis.technicalIndicators.momentum },
                          { label: 'Support', value: `$${analysis.technicalIndicators.support.toFixed(2)}` },
                          { label: 'Resistance', value: `$${analysis.technicalIndicators.resistance.toFixed(2)}` },
                          { label: 'RSI', value: analysis.technicalIndicators.rsi || 'N/A' },
                          { label: 'MACD', value: analysis.technicalIndicators.macd || 'N/A' },
                          { label: 'SMA 20', value: analysis.technicalIndicators.sma20 ? `$${parseFloat(analysis.technicalIndicators.sma20).toFixed(2)}` : 'N/A' },
                          { label: 'SMA 50', value: analysis.technicalIndicators.sma50 ? `$${parseFloat(analysis.technicalIndicators.sma50).toFixed(2)}` : 'N/A' }
                        ].map(({ label, value }) => (
                          <div key={label} className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded p-3`}>
                            <div className="text-xs opacity-70">{label}</div>
                            <div className="font-semibold">{value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* Watchlist Sidebar */}
          <div className="w-64">
            <div className={`${card} rounded-lg p-4`}>
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Star size={16} /> Watchlist
              </h3>
              {watchlist.length > 0 ? (
                <div className="space-y-2">
                  {watchlist.map(stock => (
                    <button
                      key={stock.ticker}
                      onClick={() => {
                        setTicker(stock.ticker);
                        analyzeStock(stock.ticker);
                      }}
                      className={`w-full text-left ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded p-2 hover:bg-blue-600 hover:text-white transition`}
                    >
                      <div className="font-semibold text-sm">{stock.ticker}</div>
                      <div className="text-xs opacity-70 truncate">{stock.name}</div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs opacity-60">No stocks saved yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
