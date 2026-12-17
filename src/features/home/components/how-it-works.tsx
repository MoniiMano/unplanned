import { Bookmark, Compass, Route, Sparkles } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "./section-heading";

const steps = [
  { title: "Find your kind of day", body: "Pick a mood, budget, or how much time you have. See what fits without opening a dozen tabs.", icon: Compass },
  { title: "Make a loose plan", body: "Build a route around the things you want to do, or let us pick a stop you wouldn’t normally choose.", icon: Route },
  { title: "Keep the good ones", body: "Save a place for later or send the whole itinerary to someone you’d like to bring along.", icon: Bookmark },
];

export function HowItWorks() {
  return (
    <section>
      <SectionHeading eyebrow="From free time to a day out" title="How Unplanned works" />
      <ol className="grid gap-3 md:grid-cols-3">
        {steps.map(({ title, body, icon: Icon }, index) => (
          <li key={title} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-forest/10 text-forest"><Icon className="size-5" aria-hidden="true" /></span>
              <span className="font-heading text-sm font-bold text-forest">0{index + 1}</span>
            </div>
            <h3 className="mt-4 text-lg font-extrabold tracking-tight">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HomeCta() {
  return (
    <section className="flex flex-col items-start justify-between gap-5 rounded-[1.65rem] bg-[#ecefe4] p-6 sm:flex-row sm:items-center sm:p-8 lg:px-11 lg:py-9">
      <div>
        <p className="text-[10px] font-bold tracking-[.18em] text-forest uppercase">Leave a little room for chance</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-[-.055em] text-deep sm:text-4xl">See where the day takes you.</h2>
        <p className="mt-1.5 text-sm leading-6 text-muted">Tell us what you have time for. We’ll pick something nearby.</p>
      </div>
      <ButtonLink href="/adventure" className="shrink-0"><Sparkles className="size-4" aria-hidden="true" /> Surprise me</ButtonLink>
    </section>
  );
}
