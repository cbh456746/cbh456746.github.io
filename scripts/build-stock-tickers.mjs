// Run against a fresh Nasdaq Trader nasdaqtraded.txt. Only list ticker identifiers.
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/build-stock-tickers.mjs <nasdaqtraded.txt>');
const lines = readFileSync(file, 'utf8').trim().split(/\r?\n/);
if (!lines.shift().startsWith('Nasdaq Traded|Symbol|Security Name|Listing Exchange|Market Category|ETF|Round Lot Size|Test Issue|')) {
  throw new Error('Unexpected Nasdaq directory columns');
}
const date = lines.pop().match(/^File Creation Time:\s*(\d{2})(\d{2})(\d{4})/);
if (!date) throw new Error('Missing Nasdaq directory creation date');

// TradingView uses AMEX for both NYSE American and NYSE Arca.
const venues = new Map([['N', 'NYSE'], ['Q', 'NASDAQ'], ['P', 'AMEX'], ['A', 'AMEX'], ['Z', 'CBOE']]);
const groups = { NYSE: [], NASDAQ: [], AMEX: [], CBOE: [] };
const seen = new Set();
for (const line of lines) {
  const [traded, ticker, name, exchange, , etf, , test] = line.split('|');
  const venue = venues.get(exchange);
  if (!venue || traded !== 'Y' || test !== 'N' || !/^[A-Z]{1,5}(?:\.[A-Z])?$/.test(ticker)) continue;
  if (etf !== 'Y' && /\b(warrants?|units?|rights?|preferred|notes?|debentures?|bonds?|ETNs?)\b/i.test(name)) continue;
  if (seen.has(ticker)) throw new Error('Ambiguous ticker ' + ticker);
  seen.add(ticker);
  groups[venue].push(ticker);
}

for (const [venue, tickers] of Object.entries(groups)) {
  if (tickers.length < 100) throw new Error('Incomplete market data for ' + venue);
  groups[venue] = tickers.sort().join(' ');
}
const directory = { as_of: [date[3], date[1], date[2]].join('-'), markets: groups };
writeFileSync(new URL('../_data/stock-tickers.json', import.meta.url), JSON.stringify(directory, null, 2) + '\n');
console.log(directory.as_of, seen.size, 'US tickers');
