"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function SignOutButton() {
  const [busy, setBusy] = useState(false); const router = useRouter();
  async function signOut() { setBusy(true); try { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/"); router.refresh(); } finally { setBusy(false); } }
  return <button type="button" onClick={signOut} disabled={busy} className="btn btn-ghost">{busy ? "Signing out…" : "Sign out"}</button>;
}
