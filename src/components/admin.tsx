/**
 * Building blocks for the agency (admin) pages. Server-safe: no hooks, no "use client".
 * Status colours always come with an icon and a text label, never colour alone.
 */
import { initials } from "@/lib/format";

// ---------------------------------------------------------------- Avatar

/** Fixed tints, assigned by name so a client or person always gets the same one (identity, not data). */
const AVATAR_TINTS = [
  "bg-accent-soft text-accent",
  "bg-navy/10 text-navy",
  "bg-slate/15 text-navy",
  "bg-pos-soft text-pos",
  "bg-warn-soft text-warn",
] as const;

function tintFor(key: string) {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return AVATAR_TINTS[h % AVATAR_TINTS.length];
}

export function Avatar({ name, id, size = "md", round, onDark }: { name: string; id?: string; size?: "sm" | "md" | "lg"; round?: boolean; onDark?: boolean }) {
  // Navy and slate tints vanish on the navy sidebar, so they become light-on-dark there.
  const tint = tintFor(id ?? name);
  const colors = onDark && tint.includes("text-navy") ? "bg-white/15 text-white" : tint;
  const dims = size === "sm" ? "h-7 w-7 text-[11px]" : size === "lg" ? "h-11 w-11 text-sm" : "h-9 w-9 text-xs";
  return (
    <span aria-hidden className={`inline-grid shrink-0 place-items-center font-semibold ${round ? "rounded-full" : "rounded-lg"} ${dims} ${colors}`}>
      {initials(name)}
    </span>
  );
}

// ---------------------------------------------------------------- Icons (stroke icons, 24px grid)

const ICONS = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  alert: "M12 8v5M12 16.5v.01M10.3 3.9L2.6 17.5A2 2 0 004.3 20.5h15.4a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z",
  down: "M12 5v14M6 13l6 6 6-6",
  dash: "M6 12h12",
  users: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 19v-1a4 4 0 00-3-3.87M16 3.13a3.5 3.5 0 010 6.75",
  store: "M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6",
  cart: "M3 4h2l2.4 11.2a2 2 0 002 1.6h7.7a2 2 0 002-1.5L21 8H6M10 21h.01M17 21h.01",
  wallet: "M3 7a2 2 0 012-2h13v4M3 7v10a2 2 0 002 2h15V9H5a2 2 0 01-2-2zM16 14h.01",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
  pause: "M10 6v12M14 6v12",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  box: "M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8",
  cog: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5",
  user: "M20 21v-1a5 5 0 00-5-5H9a5 5 0 00-5 5v1M12 11a4 4 0 100-8 4 4 0 000 8z",
  logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

// ---------------------------------------------------------------- Stat tiles

const TILE_TONE = {
  default: { icon: "bg-canvas text-slate", value: "text-navy" },
  accent: { icon: "bg-accent-soft text-accent", value: "text-navy" },
  pos: { icon: "bg-pos-soft text-pos", value: "text-navy" },
  warn: { icon: "bg-warn-soft text-warn", value: "text-navy" },
  neg: { icon: "bg-neg-soft text-neg", value: "text-navy" },
} as const;

/** One headline number. The value stays in ink; the tone only tints the icon chip. */
export function StatTile({
  label,
  value,
  hint,
  icon,
  tone = "default",
  href,
}: {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: IconName;
  tone?: keyof typeof TILE_TONE;
  href?: string;
}) {
  const t = TILE_TONE[tone];
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        {icon && (
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${t.icon}`}>
            <Icon name={icon} />
          </span>
        )}
      </div>
      <div className={`num mt-1 text-2xl font-semibold tracking-tight ${t.value}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </>
  );
  const cls = "block rounded-xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(31,42,68,0.04)]";
  return href ? (
    <a href={href} className={`${cls} transition hover:border-accent/40 hover:shadow-md`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

// ---------------------------------------------------------------- Health

export type Health = "Profitable" | "Low margin" | "Loss" | "No activity";

const HEALTH: Record<Health, { cls: string; icon: IconName }> = {
  Profitable: { cls: "bg-pos-soft text-pos", icon: "check" },
  "Low margin": { cls: "bg-warn-soft text-warn", icon: "alert" },
  Loss: { cls: "bg-neg-soft text-neg", icon: "down" },
  "No activity": { cls: "bg-canvas text-muted", icon: "dash" },
};

export function HealthBadge({ health }: { health: Health }) {
  const h = HEALTH[health];
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${h.cls}`}>
      <Icon name={h.icon} className="h-3 w-3" />
      {health}
    </span>
  );
}

/**
 * Net margin as a thin bar on a 0-50% scale, with a tick at the client's low-margin threshold.
 * The number is always shown as text next to it; the bar is a quick visual only.
 */
export function MarginBar({ margin, threshold, label }: { margin: number; threshold: number; label: string }) {
  const SCALE = 0.5;
  const width = Math.min(Math.abs(margin), SCALE) / SCALE;
  const fill = margin < 0 ? "bg-neg" : margin < threshold ? "bg-warn" : "bg-pos";
  const tick = Math.min(threshold, SCALE) / SCALE;
  return (
    <span className="inline-flex items-center gap-2" title={`Net margin ${label}. Low-margin threshold ${(threshold * 100).toFixed(1)}%`}>
      <span className="relative h-1.5 w-20 overflow-hidden rounded-full bg-canvas ring-1 ring-line/60">
        <span className={`absolute inset-y-0 left-0 rounded-full ${fill}`} style={{ width: `${width * 100}%` }} />
        <span className="absolute -inset-y-0.5 w-px bg-navy/50" style={{ left: `${tick * 100}%` }} />
      </span>
      <span className="num w-14 text-right">{label}</span>
    </span>
  );
}

// ---------------------------------------------------------------- Small pieces

export function Chip({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "accent" | "navy" }) {
  const cls = tone === "accent" ? "bg-accent-soft text-accent" : tone === "navy" ? "bg-navy text-white" : "bg-canvas text-ink ring-1 ring-line/70";
  return <span className={`inline-flex max-w-full items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

/** A toolbar card that sits above a table or grid: search, tabs, filters. */
export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 flex flex-col gap-3 rounded-xl border border-line bg-white p-3 sm:flex-row sm:items-center sm:justify-between">{children}</div>;
}
