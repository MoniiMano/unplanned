import { ArrowUpRight, Coffee, Feather, Landmark, MoonStar, Mountain, Palette, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "./section-heading";

const moods: { name: string; caption: string; icon: LucideIcon; tint: string }[] = [
  { name: "Outdoorsy", caption: "A little fresh air", icon: Mountain, tint: "bg-[#eaf0e2] text-[#456048]" },
  { name: "Foodie", caption: "Follow your appetite", icon: Coffee, tint: "bg-[#f6e8df] text-[#934f38]" },
  { name: "Curious", caption: "Something new to learn", icon: Landmark, tint: "bg-[#f3eddb] text-[#775d2b]" },
  { name: "Slow & easy", caption: "Take your time", icon: Feather, tint: "bg-[#e8eeed] text-[#466562]" },
  { name: "Creative", caption: "Make time for art", icon: Palette, tint: "bg-[#f3e7e1] text-[#795246]" },
  { name: "After dark", caption: "The night is young", icon: MoonStar, tint: "bg-[#eae7f0] text-[#655678]" },
];

export function MoodGrid() {
  return (
    <section>
      <SectionHeading eyebrow="Follow your feeling" title="Explore by mood" detail="Start with how you want the day to feel." />
      <div className="grid grid-cols-2 gap-2.5 min-[650px]:grid-cols-3 lg:grid-cols-6 lg:gap-3">
        {moods.map(({ name, caption, icon: Icon, tint }) => (
          <Link
            href={{ pathname: "/discover", query: { mood: name } }}
            key={name}
            className="group relative grid content-start justify-items-start gap-2 rounded-[1.05rem] border border-line bg-white p-3.5 transition-colors hover:border-forest/50 sm:p-4"
          >
            <span className={`grid size-9 place-items-center rounded-xl ${tint}`}><Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" /></span>
            <ArrowUpRight aria-hidden="true" className="absolute top-4 right-3.5 size-3.5 text-muted group-hover:text-deep" />
            <span className="font-heading text-sm font-extrabold tracking-tight">{name}</span>
            <span className="text-[11px] leading-4 text-muted">{caption}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
