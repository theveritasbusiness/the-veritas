const TICKERS = [
  { label: "NIFTY 50", symbol: "^NSEI" },
  { label: "NIFTY BANK", symbol: "^NSEBANK" },
  { label: "BSE SENSEX", symbol: "^BSESN" },
  { label: "INDIA VIX", symbol: "^INDIAVIX" },
  { label: "NIFTY NEXT 50", symbol: "^NSMIDCP" },
  { label: "NIFTY MIDCAP 100", symbol: "NIFTY_MIDCAP_100.NS" },
  { label: "NIFTY SMALLCAP 100", symbol: "^CNXSC" },
  { label: "GOLD (USD/OZ)", symbol: "GC=F" },
  { label: "SILVER (USD/OZ)", symbol: "SI=F" },
  { label: "CRUDE OIL (USD/BBL)", symbol: "CL=F" },
  { label: "DOLLAR INDEX", symbol: "DX-Y.NYB" },
  { label: "NIKKEI 225", symbol: "^N225" },
  { label: "DOW JONES", symbol: "^DJI" },
  { label: "S&P 500", symbol: "^GSPC" },
  { label: "NASDAQ", symbol: "^IXIC" },
  { label: "NIFTY TOTAL MARKET", symbol: "NIFTY_TOTAL_MKT.NS" }
];

const CACHE_TTL_MS = 30_000;
const UPSTREAM_TIMEOUT_MS = 7_000;

let cachedPayload = null;
let cachedAt = 0;
let inFlightRequest = null;

async function fetchQuote(ticker) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker.symbol)}?range=1d`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; TheVeritasMarkets/1.0)"
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  });

  if (!response.ok) throw new Error(`Upstream status ${response.status}`);

  const data = await response.json();
  const meta = data?.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const previousClose = meta?.previousClose ?? meta?.chartPreviousClose;
  if (typeof price !== "number" || typeof previousClose !== "number") {
    throw new Error("Upstream quote is incomplete");
  }

  const change = price - previousClose;
  return {
    label: ticker.label,
    symbol: ticker.symbol,
    value: price,
    change,
    changePercent: previousClose ? (change / previousClose) * 100 : 0,
    sourceAsOf: meta.regularMarketTime
      ? new Date(meta.regularMarketTime * 1000).toISOString()
      : null
  };
}

async function fetchMarketTape() {
  const results = await Promise.all(
    TICKERS.map(async (ticker) => {
      try {
        return await fetchQuote(ticker);
      } catch (error) {
        console.warn(`Market quote unavailable for ${ticker.label}:`, error.message);
        return {
          label: ticker.label,
          symbol: ticker.symbol,
          value: null,
          change: null,
          changePercent: null,
          sourceAsOf: null,
          unavailable: true
        };
      }
    })
  );

  const checkedAt = new Date().toISOString();
  return {
    items: results,
    checkedAt,
    asOf: checkedAt,
    source: "Yahoo Finance",
    unavailable: results.every((item) => item.value == null)
  };
}

export default async function handler(_req, res) {
  res.setHeader("Cache-Control", "no-store");

  const now = Date.now();
  if (cachedPayload && now - cachedAt < CACHE_TTL_MS) {
    return res.status(200).json(cachedPayload);
  }

  if (!inFlightRequest) inFlightRequest = fetchMarketTape();

  try {
    const payload = await inFlightRequest;
    if (!payload.unavailable) {
      cachedPayload = payload;
      cachedAt = Date.now();
    } else if (cachedPayload) {
      return res.status(200).json({
        ...cachedPayload,
        stale: true,
        checkedAt: new Date().toISOString()
      });
    }
    return res.status(payload.unavailable ? 503 : 200).json(payload);
  } catch (error) {
    console.error("Market tape fetch failed:", error.message);
    if (cachedPayload) {
      return res.status(200).json({
        ...cachedPayload,
        stale: true,
        checkedAt: new Date().toISOString()
      });
    }
    return res.status(503).json({
      error: "Market data is temporarily unavailable",
      items: [],
      checkedAt: new Date().toISOString(),
      source: "Yahoo Finance",
      unavailable: true
    });
  } finally {
    inFlightRequest = null;
  }
}

