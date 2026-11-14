/** Accounting style: 1,234.56 / (1,234.56) / "-" for zero. */
export function money(v: number): string {
  if (!Number.isFinite(v) || Math.abs(v) < 0.005) return "-";
  const s = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return v < 0 ? `(${s})` : s;
}

export function pct(v: number): string {
  if (!Number.isFinite(v) || Math.abs(v) < 0.0005) return "-";
  const s = `${(Math.abs(v) * 100).toFixed(1)}%`;
  return v < 0 ? `(${s})` : s;
}

export function int(v: number): string {
  return Number.isFinite(v) ? Math.round(v).toLocaleString("en-US") : "0";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-11-08" -> "8 Nov 2026". */
export function niceDate(d: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  return `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
}

export const tone = (v: number) => (v > 0.005 ? "text-pos" : v < -0.005 ? "text-neg" : "text-ink");

/** "Today", "Yesterday", "3 days ago", "2 weeks ago", else "8 Nov 2026". `d` is "YYYY-MM-DD". */
export function ago(d: string, today: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return d;
  const days = Math.round((Date.parse(today) - Date.parse(d)) / 86400000);
  if (days < 0) return niceDate(d);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 35) return `${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`;
  return niceDate(d);
}

/** Relative time for an ISO timestamp, e.g. "5 min ago", "3 h ago", "2 days ago". */
export function agoTime(iso: string | null, now = Date.now()): string {
  if (!iso) return "Never";
  const mins = Math.round((now - Date.parse(iso)) / 60000);
  if (!Number.isFinite(mins)) return "Never";
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (mins < 60 * 24) return `${Math.floor(mins / 60)} h ago`;
  const days = Math.floor(mins / 1440);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return niceDate(new Date(iso).toISOString().slice(0, 10));
}

/** "Ali's Home Store" -> "AH" */
export function initials(name: string): string {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, " ").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
}
