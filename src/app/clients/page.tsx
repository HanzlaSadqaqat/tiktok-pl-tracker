import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar, HealthBadge, Icon, MarginBar, StatTile, type Health } from "@/components/admin";
import { PeriodFilter } from "@/components/PeriodFilter";
import { Empty, PageHeader } from "@/components/ui";
import { PERIODS, type Period } from "@/lib/constants";
import { loadOverview, timeZone, type OverviewRow } from "@/lib/data";
import { ago, int, money, niceDate, pct, tone } from "@/lib/format";
import { resolvePeriod, todayIn } from "@/lib/periods";
import { requirePage } from "@/lib/session";

export const metadata: Metadata = { title: "All clients" };
export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function healthOf(r: OverviewRow): Health {
  if (r.orders === 0 && r.revenue === 0 && r.businessExpenses === 0) return "No activity";
  if (r.netProfit < 0) return "Loss";
  if (r.netMargin < r.lowMarginThreshold) return "Low margin";
  return "Profitable";
}

const ROW_TINT: Record<Health, string> = { Loss: "bg-neg-soft/40", "Low margin": "bg-warn-soft/50", Profitable: "", "No activity": "" };
const HEALTH_ORDER: Record<Health, number> = { Loss: 0, "Low margin": 1, Profitable: 2, "No activity": 3 };

// Sorting never compares money across currencies: only currency-free columns can be sorted.
const SORTS = {
  health: { label: "Health", cmp: (a: OverviewRow, b: OverviewRow) => HEALTH_ORDER[healthOf(a)] - HEALTH_ORDER[healthOf(b)] || a.netMargin - b.netMargin },
  name: { label: "Client", cmp: (a: OverviewRow, b: OverviewRow) => a.client.name.localeCompare(b.client.name) },
  orders: { label: "Orders", cmp: (a: OverviewRow, b: OverviewRow) => b.orders - a.orders },
  margin: { label: "Net margin", cmp: (a: OverviewRow, b: OverviewRow) => b.netMargin - a.netMargin },
  last: { label: "Last order", cmp: (a: OverviewRow, b: OverviewRow) => (b.lastOrderDate ?? "").localeCompare(a.lastOrderDate ?? "") },
} as const;
type SortKey = keyof typeof SORTS;

export default async function OverviewPage({ searchParams }: { searchParams: SP }) {
  await requirePage("admin");
  const sp = await searchParams;
  const raw = one(sp.period);
  const period: Period = PERIODS.includes(raw as Period) ? (raw as Period) : "This Month";
  const sort: SortKey = (one(sp.sort) as SortKey) in SORTS ? (one(sp.sort) as SortKey) : "health";
  const today = todayIn(timeZone());
  const { start, end } = resolvePeriod(period, today, one(sp.start), one(sp.end));
  const rows = (await loadOverview(start, end)).sort(SORTS[sort].cmp);

  const counts = { Profitable: 0, "Low margin": 0, Loss: 0, "No activity": 0 } as Record<Health, number>;
  for (const r of rows) counts[healthOf(r)]++;
  const attention = rows.filter((r) => ["Loss", "Low margin"].includes(healthOf(r)));

  // One total per currency: amounts in different currencies are never added together.
  const totals = new Map<string, { clients: number; orders: number; revenue: number; grossProfit: number; businessExpenses: number; netProfit: number }>();
  for (const r of rows) {
    const t = totals.get(r.currency) ?? { clients: 0, orders: 0, revenue: 0, grossProfit: 0, businessExpenses: 0, netProfit: 0 };
    totals.set(r.currency, {
      clients: t.clients + 1,
      orders: t.orders + r.orders,
      revenue: t.revenue + r.revenue,
      grossProfit: t.grossProfit + r.grossProfit,
      businessExpenses: t.businessExpenses + r.businessExpenses,
      netProfit: t.netProfit + r.netProfit,
    });
  }
  const totalOrders = rows.reduce((a, r) => a + r.orders, 0);
  const allTime = period === "All Time" || (period === "Custom Range" && start === "2000-01-01" && end === "2100-12-31");
  const rangeText = allTime ? "All dates" : `${niceDate(start)} – ${niceDate(end)}`;

  const keep = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (k !== "sort" && one(v) ? [[k, one(v)!]] : [])));
  const sortHref = (k: SortKey) => {
    const q = new URLSearchParams(keep);
    if (k !== "health") q.set("sort", k);
    return `/clients${q.size ? `?${q}` : ""}`;
  };
  const SortTh = ({ k, className = "", calc }: { k: SortKey; className?: string; calc?: boolean }) => (
    <th className={`${calc ? "calc " : ""}${className}`} aria-sort={sort === k ? "descending" : undefined}>
      <Link href={sortHref(k)} className="inline-flex items-center gap-1 hover:underline">
        {SORTS[k].label}
        {sort === k && <span aria-hidden>▾</span>}
      </Link>
    </th>
  );

  return (
    <>
      <PageHeader
        title="All clients"
        subtitle={`${rangeText}. Each client in its own reporting currency.`}
        actions={
          <Link href="/clients/manage" className="btn-secondary">
            <Icon name="store" />
            Manage clients
          </Link>
        }
      />

      <div className="mb-5">
        <Suspense>
          <PeriodFilter period={period} start={start} end={end} />
        </Suspense>
      </div>

      {!rows.length ? (
        <Empty>
          No active clients yet. <Link href="/clients/manage" className="font-medium text-accent hover:underline">Create your first client</Link>.
        </Empty>
      ) : (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatTile label="Active clients" value={int(rows.length)} icon="store" tone="accent" hint={`${int(totalOrders)} orders in this period`} />
            <StatTile label="Profitable" value={int(counts.Profitable)} icon="check" tone="pos" hint="Net margin at or above threshold" />
            <StatTile label="Low margin" value={int(counts["Low margin"])} icon="alert" tone="warn" hint="Profitable, but below threshold" />
            <StatTile label="In loss" value={int(counts.Loss)} icon="down" tone="neg" hint="Net profit below zero" />
            <StatTile
              label={totals.size > 1 ? "Net profit by currency" : "Net profit"}
              value={
                <span className="flex flex-col gap-0.5">
                  {[...totals.entries()].slice(0, 3).map(([cur, t]) => (
                    <span key={cur} className={`${totals.size > 1 ? "text-lg" : ""} ${tone(t.netProfit)}`}>
                      {money(t.netProfit)} <span className="text-xs font-medium text-muted">{cur}</span>
                    </span>
                  ))}
                </span>
              }
              icon="wallet"
              hint={totals.size > 3 ? `+${totals.size - 3} more currencies below` : "Totals never mix currencies"}
            />
          </div>

          {attention.length > 0 && (
            <div className="mb-5 rounded-xl border border-warn/30 bg-warn-soft/40 p-3">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy">
                <Icon name="alert" className="h-4 w-4 text-warn" />
                Needs attention ({attention.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {attention.map((r) => (
                  <Link
                    key={r.client.id}
                    href={`/c/${r.client.slug}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-line bg-white py-1 pl-1 pr-3 text-sm hover:border-accent/40"
                  >
                    <Avatar name={r.client.name} id={r.client.id} size="sm" />
                    <span className="font-medium text-navy">{r.client.name}</span>
                    <HealthBadge health={healthOf(r)} />
                    <span className={`num text-xs ${tone(r.netProfit)}`}>{money(r.netProfit)} {r.currency}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <SortTh k="name" />
                  <SortTh k="health" />
                  <SortTh k="orders" className="text-right" />
                  <th className="calc text-right">Revenue</th>
                  <th className="calc text-right">Gross profit</th>
                  <th className="calc text-right">Business expenses</th>
                  <th className="calc text-right">Net profit</th>
                  <SortTh k="margin" calc />
                  <SortTh k="last" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const h = healthOf(r);
                  return (
                    <tr key={r.client.id} className={ROW_TINT[h]}>
                      <td>
                        <Link href={`/c/${r.client.slug}`} className="group flex items-center gap-3">
                          <Avatar name={r.client.name} id={r.client.id} />
                          <span className="min-w-0">
                            <span className="block font-medium text-navy group-hover:text-accent group-hover:underline">{r.client.name}</span>
                            <span className="block text-xs text-muted">
                              {[r.client.shopName, r.client.marketplace, r.currency].filter(Boolean).join(" · ")}
                            </span>
                            {r.fxMissing && <span className="block text-xs font-medium text-warn">Missing exchange rate</span>}
                          </span>
                        </Link>
                      </td>
                      <td><HealthBadge health={h} /></td>
                      <td className="num text-right">{int(r.orders)}</td>
                      <td className="num text-right">{money(r.revenue)}</td>
                      <td className={`num text-right ${tone(r.grossProfit)}`}>{money(r.grossProfit)}</td>
                      <td className="num text-right">{money(r.businessExpenses)}</td>
                      <td className={`num text-right font-semibold ${tone(r.netProfit)}`}>{money(r.netProfit)}</td>
                      <td className={tone(r.netMargin)}>
                        {h === "No activity" ? <span className="text-muted">-</span> : <MarginBar margin={r.netMargin} threshold={r.lowMarginThreshold} label={pct(r.netMargin)} />}
                      </td>
                      <td className="text-sm">
                        {r.lastOrderDate ? (
                          <span title={niceDate(r.lastOrderDate)} className="inline-flex items-center gap-1.5">
                            <Icon name="clock" className="h-3.5 w-3.5 text-muted" />
                            {ago(r.lastOrderDate, today)}
                          </span>
                        ) : (
                          <span className="text-muted">No orders yet</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                {[...totals.entries()].map(([cur, t]) => (
                  <tr key={cur} className="bg-canvas font-semibold">
                    <td className="px-3 py-2.5">
                      Total {cur} <span className="font-normal text-muted">({t.clients} client{t.clients === 1 ? "" : "s"})</span>
                    </td>
                    <td />
                    <td className="num px-3 text-right">{int(t.orders)}</td>
                    <td className="num px-3 text-right">{money(t.revenue)}</td>
                    <td className={`num px-3 text-right ${tone(t.grossProfit)}`}>{money(t.grossProfit)}</td>
                    <td className="num px-3 text-right">{money(t.businessExpenses)}</td>
                    <td className={`num px-3 text-right ${tone(t.netProfit)}`}>{money(t.netProfit)}</td>
                    <td className={`num px-3 ${tone(t.netProfit)}`}>{pct(t.revenue ? t.netProfit / t.revenue : 0)}</td>
                    <td />
                  </tr>
                ))}
              </tfoot>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">
            Margin bars run from 0 to 50%; the thin mark is each client&apos;s low-margin threshold. Money columns cannot be sorted because clients use different currencies.
          </p>
        </>
      )}
    </>
  );
}
