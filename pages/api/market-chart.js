const CACHE_TTL_MS = 30_000;
const UPSTREAM_TIMEOUT_MS = 7_000;
const cache = new Map();
const inFlight = new Map();

const RANGE_MAP = {
  "1d": { range: "1d", interval: "5m" },
  "5d": { range: "5d", interval: "15m" },
  "1m": { range: "1mo", interval: "1d" },
  "6m": { range: "6mo", interval: "1d" },
  "1y": { range: "1y", interval: "1d" },
  "5y": { range: "5y", interval: "1wk" },
  max: { range: "max", interval: "1mo" }
};

async function loadChart(symbol, range) {
  const config = RANGE_MAP[range] || RANGE_MAP["1d"];
  const yahooSymbol = symbol === "sensex" ? "^BSESN" : "^NSEI";
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?range=${config.range}&interval=${config.interval}`;
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; TheVeritasMarkets/1.0)" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  });
  if (!response.ok) throw new Error(`Yahoo status ${response.status}`);

  const data = await response.json();
  const result = data?.chart?.result?.[0];
  if (!result) throw new Error("No chart data returned");

  const timestamps = result.timestamp || [];
  const closes = result.indicators?.quote?.[0]?.close || [];
  const points = timestamps.flatMap((timestamp, index) => {
    const value = closes[index];
    return typeof value === "number" && Number.isFinite(value)
      ? [{ timestamp: timestamp * 1000, value: Number(value.toFixed(2)) }]
      : [];
  });
  if (!points.length) throw new Error("Chart data contained no valid prices");

  const meta = result.meta || {};
  const price = typeof meta.regularMarketPrice === "number" ? meta.regularMarketPrice : points[points.length - 1].value;
  const previousClose = typeof meta.previousClose === "number" ? meta.previousClose : (meta.chartPreviousClose ?? points[0].value);
  const change = range === "1d" ? price - previousClose : points[points.length - 1].value - points[0].value;
  const base = range === "1d" ? previousClose : points[0].value;
  const sourceAsOf = meta.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : new Date(points[points.length - 1].timestamp).toISOString();

  return {
    symbol, range,
    price: Number(price.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: base ? Number(((change / base) * 100).toFixed(2)) : 0,
    previousClose: Number(previousClose.toFixed(2)),
    points,
    sourceAsOf,
    source: "Yahoo Finance"
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const symbol = String(req.query.symbol || "nifty").toLowerCase();
  const range = String(req.query.range || "1d").toLowerCase();
  if (symbol !== "sensex" && symbol !== "nifty") return res.status(400).json({ error: "Invalid symbol" });
  if (!RANGE_MAP[range]) return res.status(400).json({ error: "Invalid range" });

  const key = `${symbol}:${range}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) return res.status(200).json(cached.payload);

  if (!inFlight.has(key)) inFlight.set(key, loadChart(symbol, range));
  try {
    const payload = await inFlight.get(key);
    cache.set(key, { payload, fetchedAt: Date.now() });
    return res.status(200).json(payload);
  } catch (error) {
    console.error(`Error loading market chart for ${symbol}:`, error.message);
    if (cached) return res.status(200).json({ ...cached.payload, stale: true });
    return res.status(503).json({ error: "Market chart temporarily unavailable", unavailable: true });
  } finally {
    inFlight.delete(key);
  }
}

