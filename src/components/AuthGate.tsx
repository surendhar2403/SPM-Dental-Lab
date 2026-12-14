"use client";
import { useEffect, useState, type ReactNode } from "react";
import { getSupabase } from "@/lib/supabase";

export default function AuthGate({ children }: { children: ReactNode }) {
  const sb = getSupabase();
  const [signedIn, setSignedIn] = useState<boolean | null>(sb ? null : true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!sb) return;
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSignedIn(Boolean(s)));
    return () => data.subscription.unsubscribe();
  }, [sb]);
  if (signedIn === null) return <p className="p-6">Loading…</p>;
  if (!signedIn)
    return (
      <form className="mx-auto mt-20 grid max-w-xs gap-3 p-4" onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const r = await sb!.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
        setError(r.error?.message ?? "");
      }}>
        <input name="email" type="email" required placeholder="Email" className="rounded border p-2" />
        <input name="password" type="password" required placeholder="Password" className="rounded border p-2" />
        <button className="rounded bg-teal-700 p-2 text-white">Sign in</button>
        <p className="text-red-600">{error}</p>
      </form>
    );
  return (
    <>
      <nav className="flex gap-4 p-3 text-sm font-medium print:hidden">
        <a href="/">Cases</a><a href="/billing">Billing</a>
        {sb && <button className="ml-auto" onClick={() => sb.auth.signOut()}>Sign out</button>}
      </nav>
      {children}
    </>
  );
}
