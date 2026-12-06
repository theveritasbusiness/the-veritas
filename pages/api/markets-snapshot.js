import { applyCacheHeaders, getMarketsSnapshot } from "../../src/lib/marketsServer";

export default async function handler(_req, res) {
  try {
    const payload = await getMarketsSnapshot();
    applyCacheHeaders(res, payload, 15, 60);
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Markets snapshot failed:", error.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      error: "Markets snapshot temporarily unavailable",
      unavailable: true
    });
  }
}
