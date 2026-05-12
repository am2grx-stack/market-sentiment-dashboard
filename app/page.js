'use client';

import { useState, useEffect } from 'react';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/market-data')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <p className="text-stone-600" style={{ fontFamily: 'Georgia, serif' }}>Loading market data…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <p className="text-rose-700" style={{ fontFamily: 'Georgia, serif' }}>Error: {error || 'No data'}</p>
      </div>
    );
  }

  const fgColor =
    data.fearGreed.value < 25 ? 'text-rose-700'
    : data.fearGreed.value < 45 ? 'text-orange-600'
    : data.fearGreed.value < 55 ? 'text-stone-600'
    : data.fearGreed.value < 75 ? 'text-emerald-700'
    : 'text-amber-600';

  const Delta = ({ value, suffix = '%' }) => {
    if (value === 0 || value === null || value === undefined) {
      return <span className="text-stone-500 font-mono text-sm">—</span>;
    }
    const positive = value > 0;
    return (
      <span className={`font-mono text-sm font-semibold ${positive ? 'text-emerald-700' : 'text-rose-700'}`}>
        {positive ? '+' : ''}{value}{suffix}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900" style={{ fontFamily: 'Georgia, serif' }}>
      <div className="border-b-2 border-stone-900 bg-white">
        <div className="max-w-6xl mx-auto px-8 py-6">
          <div className="text-xs uppercase tracking-widest text-stone-500 mb-1">Market Sentiment Tracker</div>
          <h1 className="text-4xl font-bold tracking-tight">The Lexicon Index</h1>
          <div className="text-sm text-stone-600 mt-1 italic">
            Last updated: {new Date(data.timestamp).toLocaleString()}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card label="S&P 500" value={data.sp500.value.toLocaleString()}
            day={data.sp500.dayChange} week={data.sp500.weekChange} month={data.sp500.monthChange}
            Delta={Delta} />
          <Card label="Nasdaq" value={data.nasdaq.value.toLocaleString()}
            day={data.nasdaq.dayChange} week={data.nasdaq.weekChange} month={data.nasdaq.monthChange}
            Delta={Delta} />
          <div className="bg-white border border-stone-300 p-6">
            <div className="text-xs uppercase tracking-wider text-stone-500 mb-1">Fear & Greed</div>
            <div className="flex items-baseline gap-3">
              <div className={`text-5xl font-bold ${fgColor}`}>{data.fearGreed.value}</div>
              <div className={`text-sm uppercase tracking-wider font-semibold ${fgColor}`}>{data.fearGreed.label}</div>
            </div>
          </div>
        </div>

        <h2 className="text-xs uppercase tracking-widest text-stone-500 mb-3">Lexicon Categories</h2>
        <div className="bg-white border border-stone-300 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-stone-900 text-white">
              <tr>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider">Category</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider">Share</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider">1 Day</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider">1 Week</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider">1 Month</th>
              </tr>
            </thead>
            <tbody>
              {data.lexicon.map((row, i) => (
                <tr key={i} className="border-b border-stone-200 hover:bg-stone-100">
                  <td className="px-4 py-4 font-semibold">{row.category}</td>
                  <td className="px-4 py-4 text-right font-mono font-bold">{row.pct}%</td>
                  <td className="px-4 py-4 text-right"><Delta value={row.dayChange} suffix="pp" /></td>
                  <td className="px-4 py-4 text-right"><Delta value={row.weekChange} suffix="pp" /></td>
                  <td className="px-4 py-4 text-right"><Delta value={row.monthChange} suffix="pp" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-xs text-stone-500 italic mt-8 border-t border-stone-300 pt-6">
          Sentiment tracker, not investment advice. Sentiment indicators tend to coincide with price, not lead it.
        </div>
      </div>
    </div>
  );
}

function Card({ label, value, day, week, month, Delta }) {
  return (
    <div className="bg-white border border-stone-300 p-6">
      <div className="text-xs uppercase tracking-wider text-stone-500 mb-1">{label}</div>
      <div className="text-4xl font-bold">{value}</div>
      <div className="grid grid-cols-3 gap-2 mt-4 text-xs">
        <div><div className="text-stone-500 uppercase">1d</div><Delta value={day} /></div>
        <div><div className="text-stone-500 uppercase">1w</div><Delta value={week} /></div>
        <div><div className="text-stone-500 uppercase">1m</div><Delta value={month} /></div>
      </div>
    </div>
  );
}