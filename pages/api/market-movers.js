const TICKERS = {
  nse: [
    "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS", "ICICIBANK.NS",
    "SBIN.NS", "BHARTIARTL.NS", "ITC.NS", "LT.NS", "TATAMOTORS.NS",
    "HINDUNILVR.NS", "SUNPHARMA.NS"
  ],
  bse: [
    "RELIANCE.BO", "TCS.BO", "HDFCBANK.BO", "INFY.BO", "ICICIBANK.BO",
    "SBIN.BO", "BHARTIARTL.BO", "ITC.BO", "LT.BO", "TATAMOTORS.BO",
    "HINDUNILVR.BO", "SUNPHARMA.BO"
  ]
};

const CACHE_TTL_MS = 30_000;
const UPSTREAM_TIMEOUT_MS = 7_000;
const cache = {
  nse: { data: null, fetchedAt: 0 },
  bse: { data: null, fetchedAt: 0 }
};
const inFlight = { nse: null, bse: null };

async function fetchQuote(yahooSymbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?range=1d`;
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; TheVeritasMarkets/1.0)" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  });
  if (!response.ok) throw new Error(`Upstream status ${response.status}`);

  const json = await response.json();
  const meta = json.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const previousClose = meta?.previousClose ?? meta?.chartPreviousClose;
  if (typeof price !== "number" || typeof previousClose !== "number") return null;

  return {
    symbol: yahooSymbol.split(".")[0],
    price: Number(price.toFixed(2)),
    change: Number((price - previousClose).toFixed(2)),
    changePercent: previousClose ? Number((((price - previousClose) / previousClose) * 100).toFixed(2)) : 0,
    sourceAsOf: meta.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : null
  };
}

async function loadExchangeQuotes(exchange) {
  const results = await Promise.all(TICKERS[exchange].map(async (symbol) => {
    try {
      return await fetchQuote(symbol);
    } catch (error) {
      console.warn(`Market mover unavailable for ${symbol}:`, error.message);
      return null;
    }
  }));
  return results.filter(Boolean);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const exchange = req.query.exchange === "bse" ? "bse" : "nse";
  const type = req.query.type === "losers" ? "losers" : "gainers";
  const now = Date.now();
  let items = cache[exchange].data;
  let isStale = false;

  if (!items || now - cache[exchange].fetchedAt >= CACHE_TTL_MS) {
    if (!inFlight[exchange]) inFlight[exchange] = loadExchangeQuotes(exchange);
    try {
      items = await inFlight[exchange];
      if (items.length) {
        cache[exchange] = { data: items, fetchedAt: Date.now() };
      } else {
        isStale = true;
        items = cache[exchange].data || [];
      }
    } catch (error) {
      console.error(`Error loading market movers for ${exchange}:`, error.message);
      isStale = true;
      items = cache[exchange].data || [];
    } finally {
      inFlight[exchange] = null;
    }
  }

  const sorted = [...(items || [])];
  sorted.sort((a, b) => type === "gainers"
    ? b.changePercent - a.changePercent
    : a.changePercent - b.changePercent);

  const result = sorted.slice(0, 6).map((item) => ({ ...item, stale: isStale }));
  return res.status(result.length ? 200 : 503).json(result);
}

