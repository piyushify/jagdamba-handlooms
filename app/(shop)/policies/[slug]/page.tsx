import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { policies } from "@/lib/data";

type Params = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => Object.keys(policies).map((slug) => ({ slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = policies[(await params).slug];
  return p ? { title: p.title } : {};
}

export default async function PolicyPage({ params }: Params) {
  const p = policies[(await params).slug];
  if (!p) notFound();
  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="text-3xl">{p.title}</h1>
      <div className="mt-6 space-y-4 text-muted">{p.body.map((t) => <p key={t}>{t}</p>)}</div>
    </div>
  );
}
