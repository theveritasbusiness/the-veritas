import { applyCacheHeaders, convertCurrencyRate } from "../../src/lib/marketsServer";

export default async function handler(req, res) {
  const { from = "USD", to = "INR", amount = "1" } = req.query;

  try {
    const payload = await convertCurrencyRate(from, to, amount);
    applyCacheHeaders(res, payload, 60, 300);
    return res.status(200).json(payload);
  } catch (error) {
    console.error("Currency conversion error:", error.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({
      error: "Currency conversion temporarily unavailable",
      unavailable: true
    });
  }
}
