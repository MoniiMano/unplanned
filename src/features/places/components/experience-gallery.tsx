"use client";

import { ChevronLeft, ChevronRight, Images } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ExperienceGallery({ name, photos }: { name: string; photos: string[] }) {
  const [selected, setSelected] = useState(0);
  const multiple = photos.length > 1;
  const move = (offset: number) => setSelected((index) => (index + offset + photos.length) % photos.length);

  if (!photos.length) return null;

  return (
    <section
      aria-label={`${name} photo gallery`}
      onKeyDown={(event) => {
        if (!multiple || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="relative isolate aspect-[4/3] overflow-hidden rounded-[1.65rem] bg-forest/10 sm:aspect-[2.4] sm:rounded-[2rem]">
        <Image
          key={photos[selected]}
          src={photos[selected]}
          alt={`Gallery photo ${selected + 1} for ${name}`}
          fill
          preload={selected === 0}
          sizes="(max-width: 640px) 100vw, (max-width: 1320px) 94vw, 1224px"
          className="object-cover"
        />
        {multiple && (
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-black/50 to-transparent p-4 pt-12 sm:p-6 sm:pt-12">
            <p aria-live="polite" className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-ink">
              <Images className="size-4 text-forest" aria-hidden="true" /> {selected + 1} / {photos.length}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => move(-1)}
                className="grid size-10 place-items-center rounded-full bg-white text-forest hover:bg-canvas"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => move(1)}
                className="grid size-10 place-items-center rounded-full bg-white text-forest hover:bg-canvas"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
      {multiple && (
        <ul aria-label="Gallery photos" className="mt-3 flex gap-2 overflow-x-auto px-1 py-1.5 sm:gap-3">
          {photos.map((photo, index) => (
            <li key={photo} className="shrink-0">
              <button
                type="button"
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className={cn(
                  "relative block h-14 w-20 overflow-hidden rounded-xl border-2 bg-forest/10 sm:h-16 sm:w-24",
                  index === selected ? "border-forest" : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <Image src={photo} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
