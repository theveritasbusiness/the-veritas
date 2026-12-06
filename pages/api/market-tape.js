import { applyCacheHeaders, getMarketTape } from "../../src/lib/marketsServer";

export default async function handler(_req, res) {
  try {
    const payload = await getMarketTape();
    applyCacheHeaders(res, payload, 15, 60);
    return res.status(payload.unavailable ? 503 : 200).json(payload);
  } catch (error) {
    console.error("Market tape fetch failed:", error.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      error: "Market data is temporarily unavailable",
      items: [],
      checkedAt: new Date().toISOString(),
      source: "Yahoo Finance",
      unavailable: true
    });
  }
}
