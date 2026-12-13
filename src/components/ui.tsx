import { tone } from "@/lib/format";

/**
 * Page title row. `eyebrow` is a small chip above the title, used for the client's name on client pages,
 * so subtitles can say what the page is for instead of repeating whose data it is.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
  eyebrow,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-2 inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate ring-1 ring-line">
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-navy sm:text-[1.7rem]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const CARD_MARK = { navy: "bg-navy", slate: "bg-slate", accent: "bg-accent" } as const;

/** White card with an optional header. `tone` colours the small mark next to the title. */
export function Card({
  title,
  subtitle,
  children,
  className = "",
  tone: t = "navy",
  action,
}: {
  title?: string;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  tone?: keyof typeof CARD_MARK;
  action?: React.ReactNode;
}) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {title && (
        <header className="flex items-start justify-between gap-3 border-b border-line/70 px-4 py-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-navy">
              <span aria-hidden className={`h-3.5 w-1 rounded-full ${CARD_MARK[t]}`} />
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 pl-3 text-xs text-muted">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function MetricRow({
  label,
  value,
  signed,
  strong,
}: {
  label: string;
  value: string;
  signed?: number;
  strong?: boolean;
}) {
  const color = signed !== undefined ? tone(signed) : strong ? "text-accent" : "text-navy";
  return (
    <div className={`flex items-center justify-between gap-4 border-b border-line/60 px-4 py-2.5 last:border-0 ${strong ? "bg-accent-soft/60" : ""}`}>
      <span className={`text-sm ${strong ? "font-semibold text-navy" : "text-ink/80"}`}>{label}</span>
      <span className={`num text-right font-semibold ${strong ? "text-base" : "text-sm"} ${color}`}>{value}</span>
    </div>
  );
}

const BADGE: Record<string, { cls: string; dot: string }> = {
  Profitable: { cls: "bg-pos-soft text-pos", dot: "bg-pos" },
  "Low margin": { cls: "bg-warn-soft text-warn", dot: "bg-warn" },
  Loss: { cls: "bg-neg-soft text-neg", dot: "bg-neg" },
  Cancelled: { cls: "bg-canvas text-muted", dot: "bg-muted/60" },
  Realized: { cls: "bg-pos-soft text-pos", dot: "bg-pos" },
  Estimated: { cls: "bg-accent-soft text-accent", dot: "bg-accent" },
  Excluded: { cls: "bg-canvas text-muted", dot: "bg-muted/60" },
  Paid: { cls: "bg-pos-soft text-pos", dot: "bg-pos" },
  Pending: { cls: "bg-warn-soft text-warn", dot: "bg-warn" },
};

/** Result, basis and payment badges: a coloured dot plus the word, so colour is never the only signal. */
export function Badge({ children }: { children: string }) {
  const b = BADGE[children] ?? { cls: "bg-canvas text-ink", dot: "bg-slate" };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${b.cls}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${b.dot}`} />
      {children}
    </span>
  );
}

const ORDER_STATUS: Record<string, string> = {
  Pending: "bg-canvas text-slate ring-line",
  Processing: "bg-accent-soft text-accent ring-accent/20",
  Shipped: "bg-accent-soft text-accent ring-accent/20",
  Delivered: "bg-pos-soft text-pos ring-pos/20",
  Cancelled: "bg-canvas text-muted ring-line",
  Returned: "bg-warn-soft text-warn ring-warn/20",
  Refunded: "bg-neg-soft text-neg ring-neg/20",
};

/** An order's TikTok status, as a small outlined pill with its name. */
export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ${ORDER_STATUS[status] ?? "bg-canvas text-ink ring-line"}`}>
      {status}
    </span>
  );
}

export function Empty({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white px-6 py-12 text-center text-sm text-muted">
      {icon && <div className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-accent">{icon}</div>}
      {children}
    </div>
  );
}

/** Small figure used in summary strips above tables. */
export function Figure({ label, value, valueClass = "text-navy" }: { label: string; value: React.ReactNode; valueClass?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className={`num truncate text-lg font-semibold ${valueClass}`}>{value}</p>
    </div>
  );
}

/** Edit and Delete as compact icon buttons with labels for screen readers and tooltips. */
export function RowActions({ onEdit, onDelete, label }: { onEdit: () => void; onDelete: () => void; label: string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <button className="icon-btn hover:text-accent" onClick={onEdit} title={`Edit ${label}`} aria-label={`Edit ${label}`}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
        </svg>
      </button>
      <button className="icon-btn hover:bg-neg-soft hover:text-neg" onClick={onDelete} title={`Delete ${label}`} aria-label={`Delete ${label}`}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6" />
        </svg>
      </button>
    </span>
  );
}
