# 🚀 Stock Analysis Pro

Clean, working version with all Pro features.

## ✨ Features

### Analysis
- ✅ **RSI (Relative Strength Index)** - Overbought/oversold detection
- ✅ **MACD** - Momentum indicator
- ✅ **Moving Averages** - SMA 20 & 50
- ✅ **Multi-factor scoring** - Technical, Fundamental, Sentiment
- ✅ **Smart predictions** - STRONG BUY → STRONG SELL
- ✅ **Price targets** - Conservative, Moderate, Optimistic

### UI
- ✅ **Dark Mode** - Toggle with persistence
- ✅ **Watchlist** - Save favorite stocks
- ✅ **Tabs** - Overview & Technical views
- ✅ **Responsive** - Works on all devices

### Data
- ✅ **Real-time prices** - Yahoo Finance API
- ✅ **90-day history** - For technical calculations
- ✅ **No API key needed** - Works immediately

## 🚀 Deploy to Vercel

### Step 1: Upload to GitHub
1. Create new repository: https://github.com/new
2. Name it: `stock-analysis-pro`
3. Make it Public
4. Click "Create repository"
5. Click "uploading an existing file"
6. Upload ALL files from this folder
7. Commit changes

### Step 2: Deploy
1. Go to: https://vercel.com/new
2. Sign in with GitHub
3. Import your `stock-analysis-pro` repository
4. Click "Deploy"
5. Done! Get your URL

## 📱 Usage

1. Enter any stock ticker (AAPL, TSLA, MSFT, etc.)
2. Click "Analyze"
3. View comprehensive analysis
4. Toggle dark mode with moon/sun icon
5. Click star to add to watchlist
6. Click watchlist stocks to analyze them

## 🎯 What's Included

### Analysis Metrics
- Current price & 24h change
- Technical score (0-100)
- Fundamental score (0-100)
- Sentiment score (0-100)
- Overall prediction
- Confidence level

### Technical Indicators
- Trend (Bullish/Bearish/Neutral)
- Momentum
- Support & Resistance levels
- RSI value
- MACD value
- SMA 20 & 50

### Price Targets
- Conservative (6-month)
- Moderate (6-month)
- Optimistic (6-month)
- Percentage upside/downside

## ⚙️ Customization

### Change Analysis Weights
Edit `/app/api/analyze/route.js`:

Line 60-80: `calculateTechnicalScore()` - Adjust technical scoring
Line 82-95: `calculateFundamentalScore()` - Adjust fundamental scoring  
Line 97-115: `calculateSentimentScore()` - Adjust sentiment scoring

### Change Prediction Thresholds
Edit line 117: `getPrediction()` function

```javascript
function getPrediction(score) {
  if (score >= 70) return 'STRONG_BUY'; // Adjust threshold
  if (score >= 60) return 'BUY';
  // ...
}
```

## 🛠 Tech Stack

- **Framework**: Next.js 14.2.18
- **React**: 18.3.1
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **API**: Yahoo Finance (free, unlimited)
- **Storage**: LocalStorage (client-side)

## ⚠️ Disclaimer

**Educational purposes only.**
- Not financial advice
- Past performance ≠ future results
- All investments carry risk
- Consult a licensed advisor

## 🆘 Troubleshooting

### Stock not found?
- Verify ticker is correct
- Try major stocks first (AAPL, MSFT)
- Check spelling

### Deployment failed?
- Make sure all files uploaded
- Check Vercel build logs
- Verify `app` folder at root level

### Watchlist not saving?
- Check if localStorage is enabled
- Try different browser
- Clear cache and retry

## 📈 Future Enhancements (Easy to Add)

- Price charts with chart library
- Stock comparison (side-by-side)
- Portfolio tracking
- More technical indicators
- News integration (with API key)
- Email alerts

## 📄 License

MIT - Free to use and modify

---

**Built for serious stock market analysis** 📊
