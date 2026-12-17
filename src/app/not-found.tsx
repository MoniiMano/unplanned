import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <EmptyState title="A little too off the map" description="We couldn’t find that page. There’s still plenty to discover nearby.">
        <ButtonLink href="/discover">Find an experience</ButtonLink>
      </EmptyState>
    </div>
  );
}
