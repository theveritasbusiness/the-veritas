import { API_BASE } from "./env";
import { formatIstDateTime, formatIstTime } from "./marketsFormat";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const YAHOO_HOSTS = [
  "https://query1.finance.yahoo.com",
  "https://query2.finance.yahoo.com"
];

const BACKEND_TIMEOUT_MS = 3_500;
const UPSTREAM_TIMEOUT_MS = 7_000;
const CRUMB_TTL_MS = 20 * 60 * 1000;
const SNAPSHOT_MARKET_TTL_MS = 20_000;
const SNAPSHOT_OFFHOURS_TTL_MS = 90_000;
const CHART_TTL_MS = 30_000;
const CALENDAR_TTL_MS = 60 * 60 * 1000;
const NSE_TTL_MS = 5 * 60 * 1000;

export const TAPE_TICKERS = [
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
  { label: "BRENT OIL (USD/BBL)", symbol: "BZ=F" },
  { label: "DOLLAR INDEX", symbol: "DX-Y.NYB" },
  { label: "NIKKEI 225", symbol: "^N225" },
  { label: "DOW JONES", symbol: "^DJI" },
  { label: "S&P 500", symbol: "^GSPC" },
  { label: "NASDAQ", symbol: "^IXIC" },
  { label: "NIFTY TOTAL MARKET", symbol: "NIFTY_TOTAL_MKT.NS" },
  { label: "BITCOIN (USD)", symbol: "BTC-USD" }
];

const INDEX_CARD_DEFS = [
  { name: "NIFTY 50", symbol: "^NSEI" },
  { name: "BSE SENSEX", symbol: "^BSESN" },
  { name: "NIFTY BANK", symbol: "^NSEBANK" },
  { name: "NIFTY NEXT 50", symbol: "^NSMIDCP" }
];

const PULSE_DEFS = [
  { label: "Sensex", symbol: "^BSESN" },
  { label: "Nifty 50", symbol: "^NSEI" },
  { label: "Gold (USD/oz)", symbol: "GC=F" },
  { label: "Silver (USD/oz)", symbol: "SI=F" },
  { label: "Brent Oil (USD/bbl)", symbol: "BZ=F" },
  { label: "Bitcoin (USD)", symbol: "BTC-USD" }
];

const SECTOR_DEFS = [
  { name: "NIFTY IT", symbol: "^CNXIT" },
  { name: "NIFTY AUTO", symbol: "^CNXAUTO" },
  { name: "NIFTY PHARMA", symbol: "^CNXPHARMA" },
  { name: "NIFTY FMCG", symbol: "^CNXFMCG" },
  { name: "NIFTY METAL", symbol: "^CNXMETAL" },
  { name: "NIFTY REALTY", symbol: "^CNXREALTY" },
  { name: "NIFTY BANK", symbol: "^NSEBANK" },
  { name: "NIFTY FIN SERVICE", symbol: "NIFTY_FIN_SERVICE.NS" },
  { name: "NIFTY PSU BANK", symbol: "^CNXPSUBANK" },
  { name: "NIFTY MEDIA", symbol: "^CNXMEDIA" },
  { name: "NIFTY ENERGY", symbol: "^CNXENERGY" },
  { name: "NIFTY INFRA", symbol: "^CNXINFRA" }
];

const HEATMAP_DEFS = [
  { name: "IT", symbol: "^CNXIT", size: 3 },
  { name: "BANKING", symbol: "^NSEBANK", size: 3 },
  { name: "AUTO", symbol: "^CNXAUTO", size: 2 },
  { name: "PHARMA", symbol: "^CNXPHARMA", size: 2 },
  { name: "FINANCIAL\nSERVICES", symbol: "NIFTY_FIN_SERVICE.NS", size: 2 },
  { name: "FMCG", symbol: "^CNXFMCG", size: 1.5 },
  { name: "METAL", symbol: "^CNXMETAL", size: 1.5 },
  { name: "OIL & GAS", symbol: "NIFTY_OIL_AND_GAS.NS", size: 1.5 },
  { name: "POWER", symbol: "^CNXENERGY", size: 1 },
  { name: "REALTY", symbol: "^CNXREALTY", size: 1 },
  { name: "MEDIA", symbol: "^CNXMEDIA", size: 1 },
  { name: "SERVICES", symbol: "^CNXSERVICE", size: 1 },
  { name: "INFRA", symbol: "^CNXINFRA", size: 1 },
  { name: "CONSUMER\nDURABLES", symbol: "^CNXCONSUM", size: 1 }
];

const GLOBAL_DEFS = {
  us: [
    { name: "Dow Jones", symbol: "^DJI" },
    { name: "S&P 500", symbol: "^GSPC" },
    { name: "Nasdaq Composite", symbol: "^IXIC" },
    { name: "Russell 2000", symbol: "^RUT" }
  ],
  europe: [
    { name: "FTSE 100", symbol: "^FTSE" },
    { name: "DAX", symbol: "^GDAXI" },
    { name: "CAC 40", symbol: "^FCHI" }
  ],
  asia: [
    { name: "Nikkei 225", symbol: "^N225" },
    { name: "Hang Seng", symbol: "^HSI" },
    { name: "Shanghai Composite", symbol: "000001.SS" }
  ]
};

const FX_PAIRS = [
  { code: "USD", symbol: "USDINR=X" },
  { code: "EUR", symbol: "EURINR=X" },
  { code: "GBP", symbol: "GBPINR=X" },
  { code: "JPY", symbol: "JPYINR=X" },
  { code: "AUD", symbol: "AUDINR=X" },
  { code: "CAD", symbol: "CADINR=X" },
  { code: "CHF", symbol: "CHFINR=X" },
  { code: "SGD", symbol: "SGDINR=X" },
  { code: "AED", symbol: "AEDINR=X" }
];

const NIFTY50_SYMBOLS = [
  "ADANIENT.NS", "ADANIPORTS.NS", "APOLLOHOSP.NS", "ASIANPAINT.NS", "AXISBANK.NS",
  "BAJAJ-AUTO.NS", "BAJFINANCE.NS", "BAJAJFINSV.NS", "BEL.NS", "BHARTIARTL.NS",
  "CIPLA.NS", "COALINDIA.NS", "DRREDDY.NS", "EICHERMOT.NS", "ETERNAL.NS",
  "GRASIM.NS", "HCLTECH.NS", "HDFCBANK.NS", "HDFCLIFE.NS", "HEROMOTOCO.NS",
  "HINDALCO.NS", "HINDUNILVR.NS", "ICICIBANK.NS", "INDUSINDBK.NS", "INFY.NS",
  "ITC.NS", "JIOFIN.NS", "JSWSTEEL.NS", "KOTAKBANK.NS", "LT.NS",
  "M&M.NS", "MARUTI.NS", "NESTLEIND.NS", "NTPC.NS", "ONGC.NS",
  "POWERGRID.NS", "RELIANCE.NS", "SBILIFE.NS", "SBIN.NS", "SHRIRAMFIN.NS",
  "SUNPHARMA.NS", "TCS.NS", "TECHM.NS", "TITAN.NS", "TMPV.NS", "TMCV.NS",
  "TRENT.NS", "ULTRACEMCO.NS", "WIPRO.NS"
];

const BSE_CORE_SYMBOLS = [
  "RELIANCE.BO", "TCS.BO", "HDFCBANK.BO", "INFY.BO", "ICICIBANK.BO", "SBIN.BO",
  "BHARTIARTL.BO", "ITC.BO", "LT.BO", "TMPV.BO", "TMCV.BO", "HINDUNILVR.BO",
  "SUNPHARMA.BO", "AXISBANK.BO", "KOTAKBANK.BO", "MARUTI.BO", "WIPRO.BO",
  "HCLTECH.BO", "TECHM.BO", "TATASTEEL.BO", "ULTRACEMCO.BO", "BAJFINANCE.BO",
  "NTPC.BO", "POWERGRID.BO", "TITAN.BO"
];

const RANGE_MAP = {
  "1d": { range: "1d", interval: "5m" },
  "5d": { range: "5d", interval: "15m" },
  "1m": { range: "1mo", interval: "1d" },
  "6m": { range: "6mo", interval: "1d" },
  "1y": { range: "1y", interval: "1d" },
  "5y": { range: "5y", interval: "1wk" },
  max: { range: "max", interval: "1mo" }
};

let yahooAuth = { cookie: "", crumb: "", fetchedAt: 0 };
let authPromise = null;
let snapshotCache = { data: null, fetchedAt: 0 };
let snapshotPromise = null;
let nseCache = { data: null, fetchedAt: 0 };
let calendarCache = { data: null, fetchedAt: 0 };
let ffCooldownUntil = 0;
const chartCache = new Map();
const chartInFlight = new Map();

export function applyCacheHeaders(res, payload, sMaxAge = 15, swr = 60) {
  if (!payload || payload.unavailable || payload.stale) {
    res.setHeader("Cache-Control", "no-store");
  } else {
    res.setHeader(
      "Cache-Control",
      `public, max-age=${Math.min(10, sMaxAge)}, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`
    );
  }
}

const SERVER_API_BASE = process.env.MARKETS_API_BASE || process.env.API_BASE || API_BASE;

async function tryBackend(path) {
  if (!SERVER_API_BASE || SERVER_API_BASE === "disabled") return null;
  try {
    const res = await fetch(`${SERVER_API_BASE}${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS)
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || data.unavailable) return null;
    return data;
  } catch {
    return null;
  }
}

function getIstClockParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = Number(map.hour === "24" ? 0 : map.hour);
  const minute = Number(map.minute);
  return {
    weekday: map.weekday,
    isoDate: `${map.year}-${map.month}-${map.day}`,
    minutesOfDay: hour * 60 + minute
  };
}

function computeIndianMarketStatus(niftyQuote) {
  const state = niftyQuote?.marketState;
  const { weekday, minutesOfDay } = getIstClockParts();
  const isWeekday = !["Sat", "Sun"].includes(weekday);
  const inRegularWindow = isWeekday && minutesOfDay >= 555 && minutesOfDay <= 930;
  const inPreMarket = isWeekday && minutesOfDay >= 540 && minutesOfDay < 555;

  if (state === "REGULAR" || (inRegularWindow && state !== "CLOSED")) {
    return { isOpen: true, state: "REGULAR", label: "Markets Open" };
  }
  if (state === "PRE" || inPreMarket) {
    return { isOpen: false, state: "PRE", label: "Pre-Market" };
  }
  return { isOpen: false, state: state || "CLOSED", label: "Markets Closed" };
}

function isAnyMajorMarketActive(quotesBySymbol = {}) {
  for (const sym of ["^NSEI", "^GSPC", "^FTSE", "^N225"]) {
    if (quotesBySymbol[sym]?.marketState === "REGULAR") return true;
  }
  return false;
}

async function getYahooAuth(forceRefresh = false) {
  if (!forceRefresh && yahooAuth.crumb && Date.now() - yahooAuth.fetchedAt < CRUMB_TTL_MS) {
    return yahooAuth;
  }
  if (authPromise) return authPromise;

  authPromise = (async () => {
    let cookie = "";
    for (const cookieUrl of ["https://fc.yahoo.com", "https://finance.yahoo.com/robots.txt"]) {
      try {
        const res = await fetch(cookieUrl, {
          headers: { "User-Agent": UA },
          signal: AbortSignal.timeout(4000)
        });
        const setCookie = res.headers.get("set-cookie");
        if (setCookie) {
          cookie = setCookie.split(";")[0];
          break;
        }
      } catch {
        // Try next cookie host
      }
    }
    if (!cookie) throw new Error("Failed to obtain Yahoo session cookie");

    let crumb = "";
    for (const host of YAHOO_HOSTS) {
      try {
        const res = await fetch(`${host}/v1/test/getcrumb`, {
          headers: { "User-Agent": UA, Cookie: cookie },
          signal: AbortSignal.timeout(4000)
        });
        if (res.ok) {
          const text = (await res.text()).trim();
          if (text && !text.startsWith("<")) {
            crumb = text;
            break;
          }
        }
      } catch {
        // Try next host
      }
    }
    if (!crumb) throw new Error("Failed to obtain Yahoo crumb");

    yahooAuth = { cookie, crumb, fetchedAt: Date.now() };
    return yahooAuth;
  })().finally(() => {
    authPromise = null;
  });

  return authPromise;
}

async function fetchYahooWithFailover(pathBuilder, { needsCrumb = false, method = "GET", body = undefined } = {}) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const auth = needsCrumb ? await getYahooAuth(attempt > 0) : null;
    for (const host of YAHOO_HOSTS) {
      try {
        const headers = { "User-Agent": UA };
        if (auth?.cookie) headers.Cookie = auth.cookie;
        if (body !== undefined) headers["Content-Type"] = "application/json";

        const res = await fetch(pathBuilder(host, auth?.crumb), {
          method,
          headers,
          body: body !== undefined ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
        });

        if (needsCrumb && (res.status === 401 || res.status === 403) && attempt === 0) {
          yahooAuth.fetchedAt = 0;
          break;
        }
        if (!res.ok) throw new Error(`Yahoo HTTP ${res.status}`);
        return await res.json();
      } catch (err) {
        lastErr = err;
      }
    }
  }
  throw lastErr || new Error("Yahoo upstream error");
}

function normalizeQuoteRecord(q) {
  if (!q || typeof q.regularMarketPrice !== "number") return null;
  const price = q.regularMarketPrice;
  const prevClose = q.regularMarketPreviousClose ?? q.previousClose ?? price;
  const change =
    typeof q.regularMarketChange === "number" ? q.regularMarketChange : price - prevClose;
  const changePercent =
    typeof q.regularMarketChangePercent === "number"
      ? q.regularMarketChangePercent
      : prevClose
        ? (change / prevClose) * 100
        : 0;

  return {
    symbol: q.symbol,
    shortName: q.shortName || q.longName || q.symbol.split(".")[0],
    price: Number(price.toFixed(2)),
    rawPrice: price,
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    previousClose: Number(prevClose.toFixed(2)),
    volume: typeof q.regularMarketVolume === "number" ? q.regularMarketVolume : null,
    fiftyTwoWeekHigh: typeof q.fiftyTwoWeekHigh === "number" ? q.fiftyTwoWeekHigh : null,
    fiftyTwoWeekLow: typeof q.fiftyTwoWeekLow === "number" ? q.fiftyTwoWeekLow : null,
    marketState: q.marketState || null,
    currency: q.currency || null,
    sourceAsOf: q.regularMarketTime ? new Date(q.regularMarketTime * 1000).toISOString() : null
  };
}

async function fetchYahooBatchQuotes(symbols) {
  const unique = Array.from(new Set(symbols.filter(Boolean)));
  const chunks = [];
  for (let i = 0; i < unique.length; i += 45) chunks.push(unique.slice(i, i + 45));

  const settled = await Promise.allSettled(
    chunks.map((chunk) =>
      fetchYahooWithFailover(
        (host, crumb) =>
          `${host}/v7/finance/quote?symbols=${encodeURIComponent(chunk.join(","))}&crumb=${encodeURIComponent(crumb)}`,
        { needsCrumb: true }
      )
    )
  );

  const bySymbol = {};
  for (const entry of settled) {
    if (entry.status !== "fulfilled") continue;
    for (const row of entry.value?.quoteResponse?.result || []) {
      const normalized = normalizeQuoteRecord(row);
      if (normalized) bySymbol[normalized.symbol] = normalized;
    }
  }
  return bySymbol;
}

async function runYahooScreener({ exchange = "NSI", extraOperands = [], size = 0, sortField = "dayvolume", sortType = "DESC" }) {
  const data = await fetchYahooWithFailover(
    (host, crumb) =>
      `${host}/v1/finance/screener?crumb=${encodeURIComponent(crumb)}&lang=en-IN&region=IN`,
    {
      needsCrumb: true,
      method: "POST",
      body: {
        size,
        offset: 0,
        sortField,
        sortType,
        quoteType: "EQUITY",
        query: {
          operator: "AND",
          operands: [
            { operator: "EQ", operands: ["region", "in"] },
            { operator: "EQ", operands: ["exchange", exchange] },
            ...extraOperands
          ]
        }
      }
    }
  );
  return data?.finance?.result?.[0] || null;
}

async function fetchScreenerAnalytics() {
  const [advRes, decRes, allRes, activeRes, nifty100Gain, nifty100Loss, bse500Gain, bse500Loss] =
    await Promise.allSettled([
      runYahooScreener({ exchange: "NSI", extraOperands: [{ operator: "GT", operands: ["percentchange", 0] }], size: 0 }),
      runYahooScreener({ exchange: "NSI", extraOperands: [{ operator: "LT", operands: ["percentchange", 0] }], size: 0 }),
      runYahooScreener({ exchange: "NSI", extraOperands: [], size: 0 }),
      runYahooScreener({
        exchange: "NSI",
        extraOperands: [{ operator: "GT", operands: ["intradaymarketcap", 50_000_000_000] }],
        size: 10,
        sortField: "dayvolume",
        sortType: "DESC"
      }),
      runYahooScreener({
        exchange: "NSI",
        extraOperands: [{ operator: "GT", operands: ["intradaymarketcap", 200_000_000_000] }],
        size: 12,
        sortField: "percentchange",
        sortType: "DESC"
      }),
      runYahooScreener({
        exchange: "NSI",
        extraOperands: [{ operator: "GT", operands: ["intradaymarketcap", 200_000_000_000] }],
        size: 12,
        sortField: "percentchange",
        sortType: "ASC"
      }),
      runYahooScreener({
        exchange: "BSE",
        extraOperands: [{ operator: "GT", operands: ["intradaymarketcap", 80_000_000_000] }],
        size: 12,
        sortField: "percentchange",
        sortType: "DESC"
      }),
      runYahooScreener({
        exchange: "BSE",
        extraOperands: [{ operator: "GT", operands: ["intradaymarketcap", 80_000_000_000] }],
        size: 12,
        sortField: "percentchange",
        sortType: "ASC"
      })
    ]);

  const mapQuotes = (settled) => {
    if (settled.status !== "fulfilled" || !settled.value?.quotes) return [];
    return settled.value.quotes
      .map(normalizeQuoteRecord)
      .filter(Boolean)
      .map((q) => ({
        symbol: q.symbol.split(".")[0],
        fullSymbol: q.symbol,
        name: q.shortName,
        price: q.price,
        change: q.change,
        changePercent: q.changePercent,
        volume: q.volume,
        sourceAsOf: q.sourceAsOf
      }));
  };

  const advances = advRes.status === "fulfilled" ? advRes.value?.total ?? null : null;
  const declines = decRes.status === "fulfilled" ? decRes.value?.total ?? null : null;
  const total = allRes.status === "fulfilled" ? allRes.value?.total ?? null : null;
  const unchanged =
    advances != null && declines != null && total != null
      ? Math.max(0, total - advances - declines)
      : null;

  return {
    breadth: advances != null && declines != null ? { advances, declines, unchanged, total } : null,
    mostActive: mapQuotes(activeRes),
    nifty100: { gainers: mapQuotes(nifty100Gain), losers: mapQuotes(nifty100Loss) },
    bse500: { gainers: mapQuotes(bse500Gain), losers: mapQuotes(bse500Loss) }
  };
}

async function fetchNseSupplement() {
  if (nseCache.data && Date.now() - nseCache.fetchedAt < NSE_TTL_MS) {
    return nseCache.data;
  }

  const hdrs = {
    "User-Agent": UA,
    Accept: "application/json, text/plain, */*",
    Referer: "https://www.nseindia.com/"
  };

  const [fiiRes, highRes, lowRes] = await Promise.allSettled([
    fetch("https://www.nseindia.com/api/fiidiiTradeReact", { headers: hdrs, signal: AbortSignal.timeout(4500) }).then((r) => (r.ok ? r.json() : null)),
    fetch("https://www.nseindia.com/api/live-analysis-52Week?index=high", { headers: hdrs, signal: AbortSignal.timeout(4500) }).then((r) => (r.ok ? r.json() : null)),
    fetch("https://www.nseindia.com/api/live-analysis-52Week?index=low", { headers: hdrs, signal: AbortSignal.timeout(4500) }).then((r) => (r.ok ? r.json() : null))
  ]);

  let fiiDii = nseCache.data?.fiiDii || null;
  if (fiiRes.status === "fulfilled" && Array.isArray(fiiRes.value) && fiiRes.value.length > 0) {
    const fiiRow = fiiRes.value.find((r) => String(r.category || "").toUpperCase().includes("FII"));
    const diiRow = fiiRes.value.find((r) => String(r.category || "").toUpperCase().includes("DII"));
    const fii = Number(Number(fiiRow?.netValue ?? 0).toFixed(2));
    const dii = Number(Number(diiRow?.netValue ?? 0).toFixed(2));
    const date = fiiRow?.date || diiRow?.date || "";
    const latest = {
      fii,
      dii,
      net: Number((fii + dii).toFixed(2)),
      fiiBuy: Number(fiiRow?.buyValue ?? 0),
      fiiSell: Number(fiiRow?.sellValue ?? 0),
      diiBuy: Number(diiRow?.buyValue ?? 0),
      diiSell: Number(diiRow?.sellValue ?? 0),
      date
    };
    fiiDii = { cash: latest, history: [latest], source: "NSE India" };
  }

  let week52 = nseCache.data?.week52 || null;
  if (highRes.status === "fulfilled" && highRes.value && lowRes.status === "fulfilled" && lowRes.value) {
    const newHigh =
      (highRes.value.dataLtpGreater20?.length || 0) + (highRes.value.dataLtpLess20?.length || 0);
    const newLow =
      (lowRes.value.dataLtpGreater20?.length || 0) + (lowRes.value.dataLtpLess20?.length || 0);
    const total = newHigh + newLow || 1;
    week52 = {
      newHigh,
      newLow,
      highPct: Math.round((newHigh / total) * 100),
      lowPct: Math.round((newLow / total) * 100),
      asOf: highRes.value.timestamp || null,
      source: "NSE India"
    };
  }

  const next = { fiiDii, week52 };
  if (fiiDii || week52) nseCache = { data: next, fetchedAt: Date.now() };
  return next;
}

const COUNTRY_LABEL_MAP = {
  USD: { name: "USA", flag: "🇺🇸" },
  INR: { name: "India", flag: "🇮🇳" },
  EUR: { name: "Eurozone", flag: "🇪🇺" },
  GBP: { name: "UK", flag: "🇬🇧" },
  JPY: { name: "Japan", flag: "🇯🇵" },
  CNY: { name: "China", flag: "🇨🇳" },
  AUD: { name: "Australia", flag: "🇦🇺" },
  CAD: { name: "Canada", flag: "🇨🇦" },
  CHF: { name: "Switzerland", flag: "🇨🇭" }
};

const COUNTRY_NAME_FLAGS = {
  "United States": { name: "USA", flag: "🇺🇸" },
  India: { name: "India", flag: "🇮🇳" },
  "Euro Zone": { name: "Eurozone", flag: "🇪🇺" },
  Germany: { name: "Germany", flag: "🇩🇪" },
  France: { name: "France", flag: "🇫🇷" },
  "United Kingdom": { name: "UK", flag: "🇬🇧" },
  Japan: { name: "Japan", flag: "🇯🇵" },
  China: { name: "China", flag: "🇨🇳" },
  Australia: { name: "Australia", flag: "🇦🇺" },
  Canada: { name: "Canada", flag: "🇨🇦" },
  Switzerland: { name: "Switzerland", flag: "🇨🇭" }
};

function cleanCalField(val) {
  const s = String(val ?? "").replace(/&nbsp;/gi, "").trim();
  return s || "-";
}

function inferNasdaqImpact(row) {
  const name = String(row.eventName || "").toLowerCase();
  if (/(cpi|inflation|gdp|payroll|fomc|rate|rbi|fed|pmi|retail sales|unemployment|trade balance|industrial production)/.test(name)) {
    return "High";
  }
  return cleanCalField(row.consensus) !== "-" ? "Medium" : "Low";
}

async function fetchNasdaqCalendarFallback() {
  const dates = [];
  const base = new Date();
  for (let i = 0; i < 5; i += 1) {
    const d = new Date(base.getTime() + i * 24 * 60 * 60 * 1000);
    dates.push(d.toISOString().slice(0, 10));
  }

  const settled = await Promise.allSettled(
    dates.map((iso) =>
      fetch(`https://api.nasdaq.com/api/calendar/economicevents?date=${iso}`, {
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(4500)
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => ({ iso, rows: j?.data?.rows || [] }))
    )
  );

  const majorSet = new Set(["United States", "India", "Euro Zone", "Germany", "United Kingdom", "Japan", "China"]);
  const events = [];
  for (const entry of settled) {
    if (entry.status !== "fulfilled" || !Array.isArray(entry.value.rows)) continue;
    const { iso, rows } = entry.value;
    for (const row of rows) {
      if (!row?.eventName) continue;
      if (!majorSet.has(row.country) && cleanCalField(row.consensus) === "-") continue;
      const gmtMatch = String(row.gmt || "").match(/^(\d{2}):(\d{2})$/);
      const dt = gmtMatch
        ? new Date(`${iso}T${gmtMatch[1]}:${gmtMatch[2]}:00Z`)
        : new Date(`${iso}T06:00:00Z`);
      const { isoDate } = getIstClockParts(dt);
      const meta = COUNTRY_NAME_FLAGS[row.country] || { name: row.country || "Global", flag: "🌐" };
      events.push({
        isoDate,
        timestamp: dt.getTime(),
        time: gmtMatch ? formatIstTime(dt) : "All Day",
        event: row.eventName,
        currency: "",
        country: meta.name,
        flag: meta.flag,
        impact: inferNasdaqImpact(row),
        actual: cleanCalField(row.actual),
        forecast: cleanCalField(row.consensus),
        previous: cleanCalField(row.previous)
      });
    }
  }
  const impactRank = { High: 3, Medium: 2, Low: 1 };
  return events.sort((a, b) => (impactRank[b.impact] || 0) - (impactRank[a.impact] || 0) || a.timestamp - b.timestamp);
}

async function fetchEconomicCalendar() {
  if (calendarCache.data?.length && Date.now() - calendarCache.fetchedAt < CALENDAR_TTL_MS) {
    return calendarCache.data;
  }
  if (Date.now() >= ffCooldownUntil) {
    try {
      const res = await fetch("https://nfs.faireconomy.media/ff_calendar_thisweek.json", {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(5000)
      });
      if (res.status === 429) {
        const retrySec = Number(res.headers.get("retry-after")) || 300;
        ffCooldownUntil = Date.now() + retrySec * 1000;
        throw new Error(`Calendar HTTP 429`);
      }
      if (!res.ok) throw new Error(`Calendar HTTP ${res.status}`);
      const raw = await res.json();
      if (!Array.isArray(raw)) throw new Error("Calendar payload invalid");

      const impactRank = { High: 3, Medium: 2, Low: 1 };
      const events = raw
        .filter((ev) => ev?.title && ev?.date && (ev.impact === "High" || ev.impact === "Medium" || ev.country === "INR" || ev.country === "USD"))
        .map((ev) => {
          const dt = new Date(ev.date);
          const { isoDate } = getIstClockParts(dt);
          const countryMeta = COUNTRY_LABEL_MAP[ev.country] || { name: ev.country || "Global", flag: "🌐" };
          return {
            isoDate,
            timestamp: dt.getTime(),
            time: formatIstTime(dt),
            event: ev.title,
            currency: ev.country || "",
            country: countryMeta.name,
            flag: countryMeta.flag,
            impact: ev.impact || "Low",
            actual: ev.actual || "-",
            forecast: ev.forecast || "-",
            previous: ev.previous || "-"
          };
        })
        .sort((a, b) => (impactRank[b.impact] || 0) - (impactRank[a.impact] || 0) || a.timestamp - b.timestamp);

      calendarCache = { data: events, fetchedAt: Date.now() };
      return events;
    } catch {
      // Fall through to Nasdaq backup
    }
  }

  try {
    const fallbackEvents = await fetchNasdaqCalendarFallback();
    if (fallbackEvents.length > 0) {
      calendarCache = { data: fallbackEvents, fetchedAt: Date.now() };
      return fallbackEvents;
    }
  } catch {
    // Keep stale cache
  }
  return calendarCache.data || [];
}

function buildMoversFromQuotes(symbols, quotesBySymbol) {
  return symbols
    .map((sym) => quotesBySymbol[sym])
    .filter(Boolean)
    .map((q) => ({
      symbol: q.symbol.split(".")[0],
      fullSymbol: q.symbol,
      name: q.shortName,
      price: q.price,
      change: q.change,
      changePercent: q.changePercent,
      volume: q.volume,
      sourceAsOf: q.sourceAsOf
    }));
}

function buildEditorOutlook(indexCards, sectors, marketStatus) {
  const nifty = indexCards.find((c) => c.name === "NIFTY 50");
  const sensex = indexCards.find((c) => c.name === "BSE SENSEX");
  const sortedSectors = [...sectors].filter((s) => s.change != null).sort((a, b) => b.change - a.change);
  const topSector = sortedSectors[0];
  const lagSector = sortedSectors[sortedSectors.length - 1];

  if (!nifty?.value) {
    return "Tracking Indian equities, global indices, and commodities across live exchange feeds.";
  }
  const direction = nifty.change >= 0 ? "higher" : "lower";
  const prefix = marketStatus.isOpen ? "Indian benchmarks are trading" : "Indian benchmarks last settled";
  const sensexPart = sensex?.value
    ? ` while Sensex sits at ${sensex.value.toLocaleString("en-IN")} (${sensex.changePct >= 0 ? "+" : ""}${sensex.changePct.toFixed(2)}%)`
    : "";
  const sectorPart =
    topSector && lagSector
      ? ` ${topSector.name} leads (${topSector.change >= 0 ? "+" : ""}${topSector.change.toFixed(2)}%), while ${lagSector.name} lags (${lagSector.change >= 0 ? "+" : ""}${lagSector.change.toFixed(2)}%).`
      : "";
  return `${prefix} ${direction} with Nifty 50 at ${nifty.value.toLocaleString("en-IN")} (${nifty.changePct >= 0 ? "+" : ""}${nifty.changePct.toFixed(2)}%)${sensexPart}.${sectorPart}`;
}

export async function getMarketsSnapshot() {
  const backendData = await tryBackend("/markets/snapshot");
  if (backendData) {
    return {
      ...backendData,
      capabilities: { stream: true, ...(backendData.capabilities || {}) }
    };
  }

  const currentTtl = isAnyMajorMarketActive(snapshotCache.data?._quotesBySymbol)
    ? SNAPSHOT_MARKET_TTL_MS
    : SNAPSHOT_OFFHOURS_TTL_MS;
  if (snapshotCache.data && Date.now() - snapshotCache.fetchedAt < currentTtl) {
    return snapshotCache.data;
  }

  if (!snapshotPromise) {
    snapshotPromise = (async () => {
      const allSymbols = [
        ...TAPE_TICKERS.map((t) => t.symbol),
        ...SECTOR_DEFS.map((s) => s.symbol),
        ...HEATMAP_DEFS.map((h) => h.symbol),
        ...GLOBAL_DEFS.us.map((g) => g.symbol),
        ...GLOBAL_DEFS.europe.map((g) => g.symbol),
        ...GLOBAL_DEFS.asia.map((g) => g.symbol),
        ...FX_PAIRS.map((f) => f.symbol),
        ...NIFTY50_SYMBOLS,
        ...BSE_CORE_SYMBOLS
      ];

      const [quotesRes, screenerRes, nseRes, calendarRes] = await Promise.allSettled([
        fetchYahooBatchQuotes(allSymbols),
        fetchScreenerAnalytics(),
        fetchNseSupplement(),
        fetchEconomicCalendar()
      ]);

      const quotesBySymbol = quotesRes.status === "fulfilled" ? quotesRes.value : {};
      if (Object.keys(quotesBySymbol).length === 0) {
        throw new Error("Upstream market quotes unavailable");
      }

      const screener = screenerRes.status === "fulfilled" ? screenerRes.value : null;
      const nse = nseRes.status === "fulfilled" ? nseRes.value : null;
      const economicCalendar = calendarRes.status === "fulfilled" ? calendarRes.value : [];

      const tapeItems = TAPE_TICKERS.map((t) => {
        const q = quotesBySymbol[t.symbol];
        return q
          ? {
              label: t.label,
              symbol: t.symbol,
              value: q.rawPrice,
              change: q.change,
              changePercent: q.changePercent,
              marketState: q.marketState,
              sourceAsOf: q.sourceAsOf
            }
          : {
              label: t.label,
              symbol: t.symbol,
              value: null,
              change: null,
              changePercent: null,
              marketState: null,
              sourceAsOf: null,
              unavailable: true
            };
      });

      const marketStatus = computeIndianMarketStatus(quotesBySymbol["^NSEI"]);
      const indexCards = INDEX_CARD_DEFS.map((def) => {
        const q = quotesBySymbol[def.symbol];
        return {
          name: def.name,
          symbol: def.symbol,
          value: q?.rawPrice ?? null,
          change: q?.change ?? null,
          changePct: q?.changePercent ?? null,
          sourceAsOf: q?.sourceAsOf ?? null,
          time: q?.sourceAsOf ? formatIstDateTime(q.sourceAsOf) : "Unavailable"
        };
      });

      const marketPulse = PULSE_DEFS.map((def) => {
        const q = quotesBySymbol[def.symbol];
        return {
          label: def.label,
          symbol: def.symbol,
          value: q?.rawPrice ?? null,
          change: q?.changePercent ?? null,
          sourceAsOf: q?.sourceAsOf ?? null
        };
      });

      const sectors = SECTOR_DEFS.map((def) => {
        const q = quotesBySymbol[def.symbol];
        return {
          name: def.name,
          symbol: def.symbol,
          value: q?.rawPrice ?? null,
          change: q?.changePercent ?? null,
          sourceAsOf: q?.sourceAsOf ?? null
        };
      });

      const heatmap = HEATMAP_DEFS.map((def) => ({
        name: def.name,
        symbol: def.symbol,
        size: def.size,
        change: quotesBySymbol[def.symbol]?.changePercent ?? null
      }));

      const mapGlobal = (list) =>
        list.map((def) => {
          const q = quotesBySymbol[def.symbol];
          return {
            name: def.name,
            symbol: def.symbol,
            value: q?.rawPrice ?? null,
            change: q?.change ?? null,
            changePct: q?.changePercent ?? null,
            sourceAsOf: q?.sourceAsOf ?? null
          };
        });

      const globalMarkets = {
        us: mapGlobal(GLOBAL_DEFS.us),
        europe: mapGlobal(GLOBAL_DEFS.europe),
        asia: mapGlobal(GLOBAL_DEFS.asia)
      };
      globalMarkets.all = [
        ...globalMarkets.us.slice(0, 3),
        ...globalMarkets.europe.slice(0, 2),
        ...globalMarkets.asia.slice(0, 3)
      ];

      const niftyList = buildMoversFromQuotes(NIFTY50_SYMBOLS, quotesBySymbol);
      const bseList = buildMoversFromQuotes(BSE_CORE_SYMBOLS, quotesBySymbol);
      const nifty50Gainers = [...niftyList].sort((a, b) => b.changePercent - a.changePercent).slice(0, 10);
      const nifty50Losers = [...niftyList].sort((a, b) => a.changePercent - b.changePercent).slice(0, 10);
      const bseFallbackGainers = [...bseList].sort((a, b) => b.changePercent - a.changePercent).slice(0, 10);
      const bseFallbackLosers = [...bseList].sort((a, b) => a.changePercent - b.changePercent).slice(0, 10);

      const movers = {
        nifty50: { gainers: nifty50Gainers, losers: nifty50Losers },
        nifty100: {
          gainers: screener?.nifty100?.gainers?.length ? screener.nifty100.gainers : nifty50Gainers,
          losers: screener?.nifty100?.losers?.length ? screener.nifty100.losers : nifty50Losers
        },
        bse500: {
          gainers: screener?.bse500?.gainers?.length ? screener.bse500.gainers : bseFallbackGainers,
          losers: screener?.bse500?.losers?.length ? screener.bse500.losers : bseFallbackLosers
        },
        nse: { gainers: nifty50Gainers, losers: nifty50Losers },
        bse: { gainers: bseFallbackGainers, losers: bseFallbackLosers }
      };

      const mostActive = screener?.mostActive?.length
        ? screener.mostActive.slice(0, 8)
        : [...niftyList]
            .filter((item) => item.volume != null)
            .sort((a, b) => (b.volume || 0) - (a.volume || 0))
            .slice(0, 8);

      const totalNiftyVolume = niftyList.reduce((acc, s) => acc + (s.volume || 0), 0);
      const niftyAdv = niftyList.filter((s) => s.changePercent > 0).length;
      const niftyDec = niftyList.filter((s) => s.changePercent < 0).length;

      const breadth = screener?.breadth
        ? { ...screener.breadth, totalVolume: totalNiftyVolume, scope: "NSE Equities" }
        : {
            advances: niftyAdv,
            declines: niftyDec,
            unchanged: niftyList.length - niftyAdv - niftyDec,
            total: niftyList.length,
            totalVolume: totalNiftyVolume,
            scope: "Nifty 50"
          };

      const niftyRaw = NIFTY50_SYMBOLS.map((s) => quotesBySymbol[s]).filter(Boolean);
      const nearHigh = niftyRaw.filter((q) => q.fiftyTwoWeekHigh && q.rawPrice >= q.fiftyTwoWeekHigh * 0.98).length;
      const nearLow = niftyRaw.filter((q) => q.fiftyTwoWeekLow && q.rawPrice <= q.fiftyTwoWeekLow * 1.02).length;
      const weekTotal = nearHigh + nearLow || 1;

      const week52 = nse?.week52 || {
        newHigh: nearHigh,
        newLow: nearLow,
        highPct: Math.round((nearHigh / weekTotal) * 100),
        lowPct: Math.round((nearLow / weekTotal) * 100),
        source: "Yahoo Finance (Nifty 50)"
      };

      const fxRates = { INR: 1 };
      for (const pair of FX_PAIRS) {
        const q = quotesBySymbol[pair.symbol];
        if (q?.rawPrice > 0) fxRates[pair.code] = q.rawPrice;
      }

      const latestSourceIso =
        quotesBySymbol["^NSEI"]?.sourceAsOf ||
        quotesBySymbol["^GSPC"]?.sourceAsOf ||
        quotesBySymbol["BTC-USD"]?.sourceAsOf ||
        null;

      const payload = {
        checkedAt: new Date().toISOString(),
        sourceAsOf: latestSourceIso,
        asOfFormatted: latestSourceIso ? formatIstDateTime(latestSourceIso) : "",
        source: nse?.fiiDii || nse?.week52 ? "Yahoo Finance & NSE India" : "Yahoo Finance",
        stale: false,
        capabilities: { stream: false },
        marketStatus,
        editorOutlook: buildEditorOutlook(indexCards, sectors, marketStatus),
        tape: {
          items: tapeItems,
          checkedAt: new Date().toISOString(),
          sourceAsOf: latestSourceIso,
          asOf: latestSourceIso ? formatIstTime(latestSourceIso) : "",
          source: "Yahoo Finance",
          unavailable: tapeItems.every((i) => i.value == null)
        },
        indexCards,
        marketPulse,
        movers,
        mostActive,
        sectors,
        heatmap,
        globalMarkets,
        breadth,
        week52,
        fiiDii: nse?.fiiDii || null,
        economicCalendar,
        fxRates
      };

      Object.defineProperty(payload, "_quotesBySymbol", {
        value: quotesBySymbol,
        enumerable: false
      });

      return payload;
    })();
  }

  try {
    const payload = await snapshotPromise;
    snapshotCache = { data: payload, fetchedAt: Date.now() };
    return payload;
  } catch (err) {
    if (snapshotCache.data) {
      return {
        ...snapshotCache.data,
        stale: true,
        checkedAt: new Date().toISOString()
      };
    }
    throw err;
  } finally {
    snapshotPromise = null;
  }
}

export async function getMarketTape() {
  const backend = await tryBackend("/markets/tape");
  if (backend) return backend;
  const snapshot = await getMarketsSnapshot();
  return { ...snapshot.tape, stale: Boolean(snapshot.stale) };
}

export async function getMarketMovers(exchange = "nse", type = "gainers") {
  const cleanEx = ["nse", "bse", "nifty50", "nifty100", "bse500"].includes(exchange) ? exchange : "nse";
  const cleanType = type === "losers" ? "losers" : "gainers";
  const backend = await tryBackend(`/markets/movers?exchange=${cleanEx}&type=${cleanType}`);
  if (Array.isArray(backend) && backend.length > 0) return backend;

  const snapshot = await getMarketsSnapshot();
  const list = snapshot.movers?.[cleanEx]?.[cleanType] || [];
  return list.slice(0, 10).map((item) => ({ ...item, stale: Boolean(snapshot.stale) }));
}

function extractChartPoints(result) {
  const timestamps = result?.timestamp || [];
  const closes = result?.indicators?.quote?.[0]?.close || [];
  return timestamps.flatMap((ts, idx) => {
    const val = closes[idx];
    return typeof val === "number" && Number.isFinite(val)
      ? [{ timestamp: ts * 1000, value: Number(val.toFixed(2)) }]
      : [];
  });
}

function sliceLastSessionPoints(points) {
  if (points.length <= 2) return points;
  const lastTs = points[points.length - 1].timestamp;
  const sessionStart = lastTs - 14 * 60 * 60 * 1000;
  const sessionPoints = points.filter((p) => p.timestamp >= sessionStart);
  return sessionPoints.length >= 2 ? sessionPoints : points.slice(-40);
}

export async function getChartSeries({ kind = "index", symbol = "nifty", range = "1d" }) {
  const lowerSymbol = String(symbol).toLowerCase();
  const lowerRange = String(range).toLowerCase();
  const config = RANGE_MAP[lowerRange];
  if (!config) {
    const err = new Error("Invalid range");
    err.status = 400;
    throw err;
  }

  if (kind === "commodity") {
    if (lowerSymbol !== "gold" && lowerSymbol !== "silver") {
      const err = new Error("Invalid metal. Use 'gold' or 'silver'.");
      err.status = 400;
      throw err;
    }
  } else if (lowerSymbol !== "sensex" && lowerSymbol !== "nifty") {
    const err = new Error("Invalid symbol");
    err.status = 400;
    throw err;
  }

  const backendPath =
    kind === "commodity"
      ? `/markets/commodities?metal=${lowerSymbol}&range=${lowerRange}`
      : `/markets/chart?symbol=${lowerSymbol}&range=${lowerRange}`;
  const backend = await tryBackend(backendPath);
  if (backend) return backend;

  const yahooSymbol =
    kind === "commodity"
      ? (lowerSymbol === "gold" ? "GC=F" : "SI=F")
      : (lowerSymbol === "sensex" ? "^BSESN" : "^NSEI");

  const key = `${kind}:${lowerSymbol}:${lowerRange}`;
  const cached = chartCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CHART_TTL_MS) return cached.payload;

  if (!chartInFlight.has(key)) {
    chartInFlight.set(
      key,
      (async () => {
        const primary = await fetchYahooWithFailover(
          (host) =>
            `${host}/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?range=${config.range}&interval=${config.interval}`
        );
        const result = primary?.chart?.result?.[0];
        if (!result) throw new Error("No chart data returned from Yahoo");

        let points = extractChartPoints(result);
        const meta = result.meta || {};

        if (points.length === 0 && lowerRange === "1d") {
          const fallback5d = await fetchYahooWithFailover(
            (host) => `${host}/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?range=5d&interval=15m`
          ).catch(() => null);
          const points5d = extractChartPoints(fallback5d?.chart?.result?.[0]);
          if (points5d.length > 0) points = sliceLastSessionPoints(points5d);
        }

        const price =
          typeof meta.regularMarketPrice === "number"
            ? meta.regularMarketPrice
            : points[points.length - 1]?.value;
        const rawPreviousClose =
          typeof meta.previousClose === "number"
            ? meta.previousClose
            : (meta.chartPreviousClose ?? points[0]?.value ?? price);

        if (typeof price !== "number") throw new Error("Chart returned no price");

        let previousClose = rawPreviousClose;
        let change;
        let changePercent;

        if (lowerRange === "1d") {
          if (typeof meta.fulldayChange === "number" && Number.isFinite(meta.fulldayChange) && meta.fulldayChange !== 0) {
            change = meta.fulldayChange;
            previousClose = price - change;
            changePercent =
              typeof meta.regularMarketChangePercent === "number" && Number.isFinite(meta.regularMarketChangePercent)
                ? meta.regularMarketChangePercent
                : previousClose
                  ? (change / previousClose) * 100
                  : 0;
          } else {
            change = price - previousClose;
            changePercent = previousClose ? (change / previousClose) * 100 : 0;
          }
        } else {
          change = points.length >= 2 ? points[points.length - 1].value - points[0].value : price - previousClose;
          const base = points.length >= 2 ? points[0].value : previousClose;
          changePercent = base ? (change / base) * 100 : 0;
        }

        if (points.length === 0) {
          const endTs = meta.regularMarketTime ? meta.regularMarketTime * 1000 : Date.now();
          points = [
            { timestamp: endTs - 3600_000, value: Number(previousClose.toFixed(2)) },
            { timestamp: endTs, value: Number(price.toFixed(2)) }
          ];
        }

        const sourceAsOf = meta.regularMarketTime
          ? new Date(meta.regularMarketTime * 1000).toISOString()
          : new Date(points[points.length - 1].timestamp).toISOString();

        return {
          ...(kind === "commodity" ? { metal: lowerSymbol, currency: meta.currency || "USD" } : { symbol: lowerSymbol }),
          range: lowerRange,
          price: Number(price.toFixed(2)),
          change: Number(change.toFixed(2)),
          changePercent: Number(changePercent.toFixed(2)),
          previousClose: Number(previousClose.toFixed(2)),
          points,
          sourceAsOf,
          asOf: formatIstTime(sourceAsOf),
          source: "Yahoo Finance",
          isFallback: false
        };
      })()
    );
  }

  try {
    const payload = await chartInFlight.get(key);
    chartCache.set(key, { payload, fetchedAt: Date.now() });
    return payload;
  } catch (err) {
    if (cached) return { ...cached.payload, stale: true };
    throw err;
  } finally {
    chartInFlight.delete(key);
  }
}

export async function convertCurrencyRate(from = "USD", to = "INR", amount = 1) {
  const upperFrom = String(from || "USD").toUpperCase();
  const upperTo = String(to || "INR").toUpperCase();
  const numAmount = Number.isFinite(Number(amount)) ? Number(amount) : 1;

  const backend = await tryBackend(
    `/markets/fx?from=${encodeURIComponent(upperFrom)}&to=${encodeURIComponent(upperTo)}&amount=${encodeURIComponent(numAmount)}`
  );
  if (backend) return backend;

  try {
    const snapshot = await getMarketsSnapshot();
    const rates = snapshot.fxRates || {};
    if (rates[upperFrom] && rates[upperTo]) {
      const rate = rates[upperFrom] / rates[upperTo];
      return {
        from: upperFrom,
        to: upperTo,
        amount: numAmount,
        rate: Number(rate.toFixed(6)),
        result: Number((numAmount * rate).toFixed(2)),
        sourceAsOf: snapshot.sourceAsOf,
        source: "Yahoo Finance"
      };
    }
  } catch {
    // Fall through to open.er-api.com backup
  }

  const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(upperFrom)}`, {
    headers: { "User-Agent": UA },
    signal: AbortSignal.timeout(5000)
  });
  if (!res.ok) throw new Error(`Exchange rate API returned ${res.status}`);
  const data = await res.json();
  const rate = data?.rates?.[upperTo];
  if (!rate) throw new Error(`Rate not found for ${upperTo}`);

  return {
    from: upperFrom,
    to: upperTo,
    amount: numAmount,
    rate: Number(rate.toFixed(6)),
    result: Number((numAmount * rate).toFixed(2)),
    sourceAsOf: data.time_last_update_utc ? new Date(data.time_last_update_utc).toISOString() : null,
    source: "ExchangeRate-API"
  };
}
