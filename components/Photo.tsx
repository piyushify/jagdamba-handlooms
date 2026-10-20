// Product photo with a clean, neutral placeholder until a real image is added.
export default function Photo({ name, slug: _slug, src, className = "" }: { name: string; slug: string; src?: string; className?: string }) {
  return (
    <div className={`relative aspect-[4/5] w-full overflow-hidden bg-soft ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="grid h-full w-full place-items-center bg-soft p-4 text-center">
          <span className="rounded-full border border-line bg-surface/90 px-3 py-1.5 text-xs font-medium text-muted">Photo coming soon</span>
        </div>
      )}
    </div>
  );
}
