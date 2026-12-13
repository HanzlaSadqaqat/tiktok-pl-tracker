import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

const POINTS = [
  "Real profit on every TikTok Shop order",
  "Business expenses kept apart from orders",
  "Each client's data, settings and reports kept separate",
];

export default function LoginPage() {
  return (
    <div className="grid min-h-[85vh] place-items-center">
      <div className="card grid w-full max-w-4xl overflow-hidden md:grid-cols-2">
        <div className="relative hidden flex-col justify-between bg-navy p-8 text-white md:flex">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">
              <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden>
                <path d="M6 22l6-7 5 3.5L26 9" fill="none" stroke="#5fd38d" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">TikTok Shop</span>
              <span className="block text-xs text-white/60">Profit &amp; Loss</span>
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-semibold leading-snug tracking-tight">Know which orders, products and clients actually make money.</h2>
            <ul className="mt-6 space-y-3 text-sm text-white/80">
              {POINTS.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-[#5fd38d]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-white/40">Private workspace. Accounts are created by the agency admin.</p>
        </div>
        <div className="p-6 sm:p-10">
          <h1 className="text-2xl font-semibold tracking-tight text-navy">Welcome back</h1>
          <p className="mb-6 mt-1 text-sm text-muted">Sign in with the email and password the admin gave you.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
