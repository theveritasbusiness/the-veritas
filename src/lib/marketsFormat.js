import { API_BASE } from "./env";

export function fmtINR(val, minDigits = 2) {
  if (val == null || Number.isNaN(Number(val))) return "--";
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: minDigits
  }).format(Number(val));
}

export function fmtPct(val) {
  if (val == null || Number.isNaN(Number(val))) return "--";
  const num = Number(val);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(2)}%`;
}

export function fmtChange(val) {
  if (val == null || Number.isNaN(Number(val))) return "--";
  const num = Number(val);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(2)}`;
}

export function fmtVolume(val) {
  if (val == null || Number.isNaN(Number(val))) return "--";
  const num = Number(val);
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e7) return `${(num / 1e7).toFixed(2)}Cr`;
  if (num >= 1e5) return `${(num / 1e5).toFixed(2)}L`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return num.toString();
}

export function formatIstTime(isoOrDate) {
  if (!isoOrDate) return "";
  try {
    const dt = new Date(isoOrDate);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata"
    }).format(dt);
  } catch {
    return "";
  }
}

export function formatIstDateTime(isoOrDate) {
  if (!isoOrDate) return "";
  try {
    const dt = new Date(isoOrDate);
    if (Number.isNaN(dt.getTime())) return "";
    return (
      new Intl.DateTimeFormat("en-IN", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata"
      }).format(dt) + " IST"
    );
  } catch {
    return "";
  }
}

export function getTimeAgo(dateStr) {
  if (!dateStr) return "";
  try {
    const diff = Math.max(0, Date.now() - new Date(dateStr).getTime());
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins} mins ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
    const days = Math.floor(hrs / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  } catch {
    return "";
  }
}

/**
 * Subscribe to live market snapshots via /api/markets-snapshot polling (pausing when hidden)
 * and automatically upgrading to backend SSE (/markets/stream) when advertised by capabilities.
 */
export function subscribeLiveMarketsSnapshot({ onSnapshot, onError, pollMs = 20_000 }) {
  let cancelled = false;
  let timerId = null;
  let eventSource = null;

  const schedulePoll = () => {
    clearTimeout(timerId);
    if (cancelled) return;
    timerId = setTimeout(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        schedulePoll();
        return;
      }
      await loadSnapshot();
      schedulePoll();
    }, pollMs);
  };

  const attachStreamIfSupported = (snapshot) => {
    if (
      cancelled ||
      eventSource ||
      typeof window === "undefined" ||
      typeof EventSource === "undefined" ||
      !snapshot?.capabilities?.stream
    ) {
      return;
    }

    try {
      const es = new EventSource(`${API_BASE}/markets/stream`);
      eventSource = es;
      es.addEventListener("snapshot", (event) => {
        if (cancelled) return;
        try {
          const parsed = JSON.parse(event.data);
          if (parsed && !parsed.unavailable) {
            onSnapshot(parsed);
          }
        } catch {
          // Ignore malformed SSE payload
        }
      });
      es.onerror = () => {
        // Fall back cleanly to polling if stream drops
        es.close();
        if (eventSource === es) eventSource = null;
      };
    } catch {
      eventSource = null;
    }
  };

  async function loadSnapshot() {
    try {
      const res = await fetch("/api/markets-snapshot");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!cancelled && data && !data.unavailable) {
        onSnapshot(data);
        attachStreamIfSupported(data);
      }
    } catch (err) {
      if (!cancelled && onError) onError(err);
    }
  }

  const handleVisibility = () => {
    if (document.visibilityState === "visible" && !cancelled) {
      loadSnapshot();
    }
  };

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibility);
  }

  loadSnapshot().finally(schedulePoll);

  return () => {
    cancelled = true;
    clearTimeout(timerId);
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", handleVisibility);
    }
  };
}
