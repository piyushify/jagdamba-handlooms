"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode, redirectTo = "/account" }: { mode: "login" | "register"; redirectTo?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, password }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error || "Something went wrong."); return; }
      router.replace(redirectTo || data.redirect || "/account"); router.refresh();
    } catch { setError("Connection issue. Please try again."); }
    finally { setBusy(false); }
  }
  const register = mode === "register";
  return <form onSubmit={submit} className="mt-7 space-y-4">
    {register && <label className="block text-sm font-semibold">Full name<input className="input mt-1.5" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required minLength={2} maxLength={80} /></label>}
    <label className="block text-sm font-semibold">Email address<input className="input mt-1.5" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={254} /></label>
    <label className="block text-sm font-semibold">Password<input className="input mt-1.5" type="password" autoComplete={register ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} required minLength={register ? 8 : 1} maxLength={128} />{register && <span className="mt-1 block text-xs text-muted">Use at least 8 characters.</span>}</label>
    {error && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
    <button className="btn btn-primary w-full disabled:opacity-60" type="submit" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
    <p className="text-center text-sm text-muted">{register ? "Already have an account? " : "New to Jagdamba Handlooms? "}<Link className="font-semibold text-accent underline-offset-4 hover:underline" href={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"}</Link></p>
  </form>;
}
