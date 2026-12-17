import { Clock3, Wallet } from "lucide-react";
import { formatBudget, formatDuration } from "@/lib/formatters";

export function BudgetIndicator({ amount }: { amount: number }) {
  return <span className="inline-flex items-center gap-1.5" title="Estimated cost per person"><Wallet className="size-3.5 text-forest" aria-hidden="true" />{amount ? `~${formatBudget(amount)}` : "Free"}</span>;
}

export function DurationIndicator({ minutes }: { minutes: number }) {
  return <span className="inline-flex items-center gap-1.5" title="Estimated visit duration"><Clock3 className="size-3.5 text-forest" aria-hidden="true" />{formatDuration(minutes)}</span>;
}
