import type { ReactNode } from "react";

export default function PlannerLayout({ children }: { children: ReactNode }) {
  return <div data-section="planner">{children}</div>;
}
