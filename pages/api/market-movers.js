import { applyCacheHeaders, getMarketMovers } from "../../src/lib/marketsServer";

export default async function handler(req, res) {
  const exchange = String(req.query.exchange || "nse").toLowerCase();
  const type = String(req.query.type || "gainers").toLowerCase();

  try {
    const items = await getMarketMovers(exchange, type);
    const hasStale = items.some((i) => i.stale);
    applyCacheHeaders(res, { stale: hasStale, unavailable: items.length === 0 }, 15, 60);
    return res.status(items.length ? 200 : 503).json(items);
  } catch (error) {
    console.error(`Error loading market movers for ${exchange}:`, error.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      error: "Market movers temporarily unavailable",
      unavailable: true
    });
  }
}
