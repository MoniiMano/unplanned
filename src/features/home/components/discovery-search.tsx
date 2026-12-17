import { ChevronDown, Clock3, LayoutGrid, MapPin, Search, Wallet, type LucideIcon } from "lucide-react";
import { categories } from "@/data/categories";
import { LOCATIONS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

type SearchFieldProps = { label: string; name: string; icon: LucideIcon; options: ReadonlyArray<readonly [string, string]>; defaultValue?: string };

function SearchField({ label, name, icon: Icon, options, defaultValue }: SearchFieldProps) {
  return (
    <label className="relative flex min-w-0 flex-col gap-1 rounded-xl px-2 py-2 pl-9 hover:bg-canvas focus-within:bg-canvas md:px-3 md:pl-10">
      <Icon className="pointer-events-none absolute top-3 left-2.5 size-[17px] text-forest md:left-3" aria-hidden="true" />
      <span id={`home-search-${name}`} className="pointer-events-none text-[12px] font-bold text-ink">{label}</span>
      <span className="relative">
        <select aria-labelledby={`home-search-${name}`} name={name} defaultValue={defaultValue} className="block min-h-6 w-full appearance-none truncate rounded-sm bg-transparent pr-5 text-xs text-[#64655d] sm:text-[13px]">
          {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1.5 right-0 size-3.5 text-muted" aria-hidden="true" />
      </span>
    </label>
  );
}

export function DiscoverySearch() {
  return (
    <form action="/discover" aria-label="Find local experiences" className="relative z-10 mx-auto -mt-4 grid max-w-[1110px] grid-cols-2 items-center gap-x-2 gap-y-1 rounded-[1.4rem] border border-line bg-white p-2.5 shadow-[0_12px_35px_-24px_#2e352a66] sm:p-3 lg:-mt-[2.4rem] lg:grid-cols-[1.25fr_1.05fr_1fr_1fr_auto] lg:gap-2.5 lg:px-3.5">
      <SearchField label="Where" name="location" icon={MapPin} options={LOCATIONS.map(({ name }) => [name, name])} defaultValue="Bengaluru" />
      <SearchField label="Available time" name="duration" icon={Clock3} options={[["", "Any duration"], ["60", "Up to 1 hour"], ["120", "Up to 2 hours"], ["240", "Up to 4 hours"], ["480", "Up to 8 hours"]]} />
      <SearchField label="Budget" name="budget" icon={Wallet} options={[["", "Any budget"], ["0", "Free only"], ["500", "Under ₹500"], ["1000", "Under ₹1,000"], ["2000", "Under ₹2,000"]]} />
      <SearchField label="Category" name="category" icon={LayoutGrid} options={[["", "All experiences"], ...categories.map(({ id, label }) => [id, label] as const)]} />
      <Button type="submit" className="col-span-2 min-h-12 rounded-[.9rem] px-5 lg:col-span-1">
        <Search className="size-[17px]" aria-hidden="true" /> Find experiences
      </Button>
    </form>
  );
}
