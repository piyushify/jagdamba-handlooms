"use client";
import { useState } from "react";
import Photo from "./Photo";

export default function Gallery({ name, slug, images }: { name: string; slug: string; images: string[] }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="overflow-hidden rounded-3xl border border-line soft-shadow"><Photo name={name} slug={slug} src={images[i]} /></div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.map((src, n) => (
            <button key={src} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`}
              className={`w-16 overflow-hidden rounded-xl border-2 ${n === i ? "border-accent" : "border-line"}`}>
              <Photo name={name} slug={slug} src={src} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
