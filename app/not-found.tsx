import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-4xl">Page not found</h1>
      <p className="mt-3 text-muted">We couldn’t find what you were looking for.</p>
      <Link href="/" className="btn btn-primary mt-7">Back to Jagdamba Handlooms</Link>
    </div>
  );
}
