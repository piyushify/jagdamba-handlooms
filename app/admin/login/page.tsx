import { login } from "@/app/admin/actions";

export const metadata = { title: "Admin login", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm px-5 py-24">
      <h1 className="text-3xl">Admin login</h1>
      <form action={login} className="mt-6 space-y-3">
        <input name="password" type="password" required placeholder="Password" aria-label="Password" className="input" autoFocus />
        {error && <p role="alert" className="text-sm text-accent">Wrong password, or admin is not set up yet.</p>}
        <button className="btn btn-primary w-full">Log in</button>
      </form>
    </div>
  );
}
