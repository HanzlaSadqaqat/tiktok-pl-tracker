"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CURRENCIES } from "@/lib/constants";
import type { Client } from "@/lib/types";
import { Modal } from "./Modal";
import { Avatar, Chip, Icon, Toolbar } from "./admin";
import { Empty, PageHeader } from "./ui";

export async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? "Something went wrong");
  return data;
}

/** Same rule as the server's slugify(), for a live preview of the web address. */
const slugPreview = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export function ClientsManager({ initial, people }: { initial: Client[]; people: Record<string, { edit: number; view: number }> }) {
  const router = useRouter();
  const [clients, setClients] = useState(initial);
  const [editing, setEditing] = useState<Client | "new" | null>(null);
  const [deleting, setDeleting] = useState<Client | null>(null);
  const [tab, setTab] = useState<"Active" | "Archived">("Active");
  const [q, setQ] = useState("");

  async function reload() {
    setClients((await send("/api/clients", "GET")).clients);
    router.refresh(); // update the sidebar's client list and people counts
  }

  async function setStatus(c: Client, status: Client["status"]) {
    const msg =
      status === "Archived"
        ? `Archive ${c.name}? Members lose access straight away and it disappears from the overview. You can unarchive it later.`
        : `Unarchive ${c.name}? Its members get their access back.`;
    if (!confirm(msg)) return;
    try {
      await send(`/api/clients/${c.id}`, "PUT", { status });
      await reload();
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const count = { Active: clients.filter((c) => c.status === "Active").length, Archived: clients.filter((c) => c.status === "Archived").length };
  const needle = q.trim().toLowerCase();
  const shown = clients.filter(
    (c) =>
      c.status === tab &&
      (!needle || [c.name, c.slug, c.shopName, c.marketplace, c.contactName, c.contactEmail].some((v) => v.toLowerCase().includes(needle))),
  );

  return (
    <>
      <PageHeader
        title="Clients"
        subtitle="Every client has its own orders, expenses, settings and reports. Nothing is shared between clients."
        actions={<button className="btn-primary" onClick={() => setEditing("new")}>+ New client</button>}
      />

      <Toolbar>
        <div className="inline-flex rounded-lg bg-canvas p-1 text-sm" role="tablist" aria-label="Client status">
          {(["Active", "Archived"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              className={`rounded-md px-3 py-1.5 font-medium transition ${tab === t ? "bg-white text-navy shadow-sm" : "text-muted hover:text-navy"}`}
              onClick={() => setTab(t)}
            >
              {t} <span className="num ml-1 text-xs text-muted">{count[t]}</span>
            </button>
          ))}
        </div>
        <label className="relative block sm:w-72">
          <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-muted"><Icon name="search" /></span>
          <input className="field pl-9" placeholder="Search name, shop, contact..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search clients" />
        </label>
      </Toolbar>

      {!clients.length ? (
        <div className="rounded-xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-accent-soft text-accent"><Icon name="store" className="h-6 w-6" /></span>
          <p className="font-semibold text-navy">No clients yet</p>
          <p className="mt-1 text-sm text-muted">Create a client for each TikTok Shop you manage.</p>
          <button className="btn-primary mt-4" onClick={() => setEditing("new")}>+ New client</button>
        </div>
      ) : !shown.length ? (
        <Empty>{needle ? "No clients match your search." : tab === "Archived" ? "No archived clients." : "No active clients."}</Empty>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((c) => {
            const p = people[c.id] ?? { edit: 0, view: 0 };
            const archived = c.status === "Archived";
            return (
              <li key={c.id} className={`flex flex-col rounded-xl border bg-white shadow-[0_1px_2px_rgba(31,42,68,0.04)] transition hover:shadow-md ${archived ? "border-dashed border-line" : "border-line"}`}>
                <div className="flex items-start gap-3 p-4">
                  <Avatar name={c.name} id={c.id} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/c/${c.slug}`} className={`truncate text-base font-semibold hover:underline ${archived ? "text-muted" : "text-navy"}`}>{c.name}</Link>
                      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${archived ? "bg-canvas text-muted" : "bg-pos-soft text-pos"}`}>
                        <Icon name={archived ? "pause" : "check"} className="h-3 w-3" />
                        {c.status}
                      </span>
                    </div>
                    <p className="truncate font-mono text-xs text-muted">/c/{c.slug}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {c.marketplace && <Chip tone="accent">{c.marketplace}</Chip>}
                      {c.shopName && <Chip>{c.shopName}</Chip>}
                    </div>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-3 border-t border-line/70 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <dt className="text-xs text-muted">Contact</dt>
                    <dd className="truncate text-ink">{c.contactName || c.contactEmail || <span className="text-muted">Not set</span>}</dd>
                    {c.contactName && c.contactEmail && <dd className="truncate text-xs text-muted">{c.contactEmail}</dd>}
                  </div>
                  <div>
                    <dt className="text-xs text-muted">People with access</dt>
                    <dd className="flex items-center gap-1.5 text-ink">
                      <Icon name="users" className="h-3.5 w-3.5 text-muted" />
                      {p.edit + p.view === 0 ? (
                        <span className="text-muted">Admins only</span>
                      ) : (
                        <span className="num">
                          {p.edit + p.view}
                          <span className="text-xs text-muted"> · {p.edit} edit, {p.view} view</span>
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
                {c.notes && <p className="line-clamp-2 border-t border-line/70 px-4 py-2 text-xs text-muted">{c.notes}</p>}
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line/70 bg-canvas/50 px-4 py-2.5">
                  <Link href={`/c/${c.slug}`} className="btn-secondary px-2.5 py-1 text-xs">Open</Link>
                  <button className="btn-secondary px-2.5 py-1 text-xs" onClick={() => setEditing(c)}>Edit</button>
                  <Link href={`/c/${c.slug}/settings`} className="btn-secondary px-2.5 py-1 text-xs">Settings &amp; people</Link>
                  <span className="ml-auto flex gap-2">
                    {archived ? (
                      <>
                        <button className="text-xs font-medium text-accent hover:underline" onClick={() => setStatus(c, "Active")}>Unarchive</button>
                        <button className="text-xs font-medium text-neg hover:underline" onClick={() => setDeleting(c)}>Delete</button>
                      </>
                    ) : (
                      <button className="text-xs font-medium text-warn hover:underline" onClick={() => setStatus(c, "Archived")}>Archive</button>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <Modal title={editing === "new" ? "New client" : `Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <ClientForm
            client={editing === "new" ? null : editing}
            onSaved={async () => {
              setEditing(null);
              await reload();
            }}
          />
        </Modal>
      )}
      {deleting && (
        <Modal title={`Delete ${deleting.name} permanently`} onClose={() => setDeleting(null)}>
          <DeleteClient
            client={deleting}
            onDone={async () => {
              setDeleting(null);
              await reload();
            }}
          />
        </Modal>
      )}
    </>
  );
}

function ClientForm({ client, onSaved }: { client: Client | null; onSaved: () => void }) {
  const [f, setF] = useState({
    name: client?.name ?? "",
    slug: client?.slug ?? "",
    shopName: client?.shopName ?? "",
    marketplace: client?.marketplace ?? "",
    contactName: client?.contactName ?? "",
    contactEmail: client?.contactEmail ?? "",
    notes: client?.notes ?? "",
    reportingCurrency: "USD",
  });
  const [slugTouched, setSlugTouched] = useState(!!client);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));
  const slug = slugTouched ? f.slug : slugPreview(f.name);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { reportingCurrency, ...rest } = f;
      const body = { ...rest, slug };
      if (client) await send(`/api/clients/${client.id}`, "PUT", body);
      else await send("/api/clients", "POST", { ...body, reportingCurrency });
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="c-name">Client name</label>
        <input id="c-name" className="field" required maxLength={100} autoFocus value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Ali's Home Store" />
      </div>
      <div>
        <label className="label" htmlFor="c-slug">Web address</label>
        <div className="flex items-center gap-1">
          <span className="text-sm text-muted">/c/</span>
          <input
            id="c-slug"
            className="field font-mono"
            maxLength={60}
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
            }}
          />
        </div>
        {client && slug !== client.slug && <p className="mt-1 text-xs text-warn">Old links to /c/{client.slug} will stop working.</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-shop">TikTok Shop name</label>
          <input id="c-shop" className="field" maxLength={100} value={f.shopName} onChange={(e) => set("shopName", e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="c-mkt">Marketplace</label>
          <input id="c-mkt" className="field" maxLength={40} value={f.marketplace} onChange={(e) => set("marketplace", e.target.value)} placeholder="US, UK, MY, PH..." />
        </div>
        <div>
          <label className="label" htmlFor="c-cn">Contact name</label>
          <input id="c-cn" className="field" maxLength={80} value={f.contactName} onChange={(e) => set("contactName", e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="c-ce">Contact email</label>
          <input id="c-ce" type="email" className="field" value={f.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
        </div>
      </div>
      {!client && (
        <div>
          <label className="label" htmlFor="c-cur">Reporting currency</label>
          <select id="c-cur" className="field" value={f.reportingCurrency} onChange={(e) => set("reportingCurrency", e.target.value)}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <p className="mt-1 text-xs text-muted">All of this client&apos;s reports are shown in this currency. You can change it and load exchange rates in the client&apos;s Settings.</p>
        </div>
      )}
      <div>
        <label className="label" htmlFor="c-notes">Notes</label>
        <textarea id="c-notes" className="field min-h-20" maxLength={2000} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
      </div>
      {error && <p className="rounded-md bg-neg-soft px-3 py-2 text-sm text-neg">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "Saving..." : client ? "Save changes" : "Create client"}</button>
    </form>
  );
}

function DeleteClient({ client, onDone }: { client: Client; onDone: () => void }) {
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const matches = typed.trim().toLowerCase() === client.name.trim().toLowerCase();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await send(`/api/clients/${client.id}`, "DELETE", { confirmName: typed });
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="rounded-md bg-neg-soft px-3 py-2 text-sm text-neg">
        This permanently deletes <strong>{client.name}</strong> with all its orders, business expenses, settings and people&apos;s access. It cannot be undone.
      </p>
      <div>
        <label className="label" htmlFor="del-name">Type <strong>{client.name}</strong> to confirm</label>
        <input id="del-name" className="field" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} />
      </div>
      {error && <p className="rounded-md bg-neg-soft px-3 py-2 text-sm text-neg">{error}</p>}
      <button className="btn-danger w-full" disabled={!matches || busy}>{busy ? "Deleting..." : "Delete permanently"}</button>
    </form>
  );
}
