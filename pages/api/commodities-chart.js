import { applyCacheHeaders, getChartSeries } from "../../src/lib/marketsServer";

export default async function handler(req, res) {
  const metal = String(req.query.metal || "gold").toLowerCase();
  const range = String(req.query.range || "1d").toLowerCase();

  try {
    const payload = await getChartSeries({ kind: "commodity", symbol: metal, range });
    applyCacheHeaders(res, payload, 20, 60);
    return res.status(200).json(payload);
  } catch (error) {
    if (error.status === 400) {
      return res.status(400).json({ error: error.message });
    }
    console.error(`Error loading commodities chart for ${metal}:`, error.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      error: "Commodities chart temporarily unavailable",
      unavailable: true
    });
  }
}
