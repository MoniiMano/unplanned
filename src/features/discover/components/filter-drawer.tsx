"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

export function FilterDrawer({
  children,
  onClose,
  onReset,
  count,
}: {
  children: ReactNode;
  onClose: () => void;
  onReset: () => void;
  count?: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  function close() {
    ref.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="discover-filter-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-auto rounded-t-[2rem] border border-line bg-canvas text-ink shadow-2xl backdrop:bg-ink/55"
    >
      <div>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-canvas px-6 py-4">
          <h2 id="discover-filter-title" className="text-xl font-bold">Filters</h2>
          <button
            type="button"
            autoFocus
            aria-label="Close filters"
            onClick={close}
            className="grid size-10 place-items-center rounded-full border border-line hover:bg-white"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
        <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-line bg-canvas px-6 py-4">
          <button type="button" onClick={onReset} className="text-sm font-bold text-forest underline underline-offset-4">
            Reset filters
          </button>
          <button type="button" onClick={close} className="rounded-full bg-forest px-5 py-3 text-sm font-bold text-white">
            {count === undefined ? "Show results" : `Show ${count} ${count === 1 ? "experience" : "experiences"}`}
          </button>
        </div>
      </div>
    </dialog>
  );
}
