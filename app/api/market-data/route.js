import axios from 'axios';

async function getFearGreed() {
  try {
    const res = await axios.get('https://production.dataviz.cnn.io/index/fearandgreed/graphdata', {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });
    return {
      value: Math.round(res.data.fear_and_greed.score),
      label: res.data.fear_and_greed.rating
    };
  } catch (e) {
    return { value: 50, label: 'Neutral' };
  }
}

async function getMarketData(symbol) {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1mo`;
    const res = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const result = res.data.chart.result[0];
    const closes = result.indicators.quote[0].close.filter(x => x !== null);
    const current = closes[closes.length - 1];
    const yesterday = closes[closes.length - 2];
    const weekAgo = closes[Math.max(0, closes.length - 6)];
    const monthAgo = closes[0];
    return {
      value: Math.round(current * 100) / 100,
      dayChange: Math.round((current / yesterday - 1) * 10000) / 100,
      weekChange: Math.round((current / weekAgo - 1) * 10000) / 100,
      monthChange: Math.round((current / monthAgo - 1) * 10000) / 100
    };
  } catch (e) {
    return { value: 0, dayChange: 0, weekChange: 0, monthChange: 0 };
  }
}

function getLexiconScores() {
  // Mock data for now. Replace with real headline scraper in Phase 8.
  return [
    { category: 'Bullish Action', pct: 32, dayChange: 2, weekChange: 8, monthChange: 22 },
    { category: 'Records & Milestones', pct: 24, dayChange: 3, weekChange: 11, monthChange: 19 },
    { category: 'Strength Adjectives', pct: 16, dayChange: 0, weekChange: 4, monthChange: 9 },
    { category: 'FOMO / Euphoria', pct: 9, dayChange: 1, weekChange: 4, monthChange: 7 },
    { category: 'Caution Words', pct: 11, dayChange: -1, weekChange: -5, monthChange: -16 },
    { category: 'Decline Verbs', pct: 5, dayChange: -1, weekChange: -3, monthChange: -22 },
    { category: 'Crisis Language', pct: 3, dayChange: 0, weekChange: -1, monthChange: -19 }
  ];
}

export async function GET() {
  const [sp500, nasdaq, fearGreed] = await Promise.all([
    getMarketData('%5EGSPC'),
    getMarketData('%5EIXIC'),
    getFearGreed()
  ]);

  return Response.json({
    timestamp: new Date().toISOString(),
    sp500,
    nasdaq,
    fearGreed,
    lexicon: getLexiconScores()
  });
}

// Force fresh data every minute, not cached
export const revalidate = 60;