"use client";

import { AlertCircle } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <EmptyState icon={AlertCircle} title="We took a wrong turn" description="This page didn't load as expected. Try again, or head back to discovery.">
        <div className="flex flex-wrap justify-center gap-2"><Button onClick={reset}>Try again</Button><ButtonLink href="/discover" variant="outline">Discover</ButtonLink></div>
      </EmptyState>
    </div>
  );
}
