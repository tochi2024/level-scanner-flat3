// Same-site relay for public market data (MEXC, Bybit, Binance). No keys, no accounts.
const HOSTS = { mexc: "https://contract.mexc.com", bybit: "https://api.bybit.com", binance: "https://fapi.binance.com" };
const ALLOW = { mexc: /^\/api\/v1\/contract\//, bybit: /^\/v5\/market\//, binance: /^\/(fapi\/v1|futures\/data)\// };

module.exports = async (req, res) => {
  const { h, p } = req.query;
  if (!HOSTS[h] || typeof p !== "string" || !ALLOW[h].test(p)) return res.status(400).json({ error: "bad request" });
  try {
    const r = await fetch(HOSTS[h] + p, { headers: { "User-Agent": "Mozilla/5.0" } });
    const body = await r.text();
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");
    res.status(r.status).send(body);
  } catch (e) {
    res.status(502).json({ error: String(e.message || e) });
  }
};
