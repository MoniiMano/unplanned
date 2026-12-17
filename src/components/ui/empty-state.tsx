import { Compass, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, description, children, icon: Icon = Compass }: { title: string; description: string; children?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="grid justify-items-center gap-3 rounded-3xl border border-dashed border-line bg-white px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-forest/10 text-forest"><Icon aria-hidden="true" className="size-5" /></span>
      <h2 className="text-xl font-extrabold">{title}</h2>
      <p className="max-w-sm text-sm leading-6 text-muted">{description}</p>
      {children}
    </div>
  );
}
