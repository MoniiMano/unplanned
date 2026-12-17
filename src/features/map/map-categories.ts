import { Camera, Coffee, Landmark, Leaf, MoonStar, Mountain, Palette, Waves } from "lucide-react";
import type { ExperienceCategory } from "@/types/experience";

// SVG bodies are fixed application markup for Leaflet's HTML-based DivIcons.
export const mapCategories = {
  nature: {
    icon: Leaf, color: "#526b55",
    shape: '<path d="M20 4c-9 0-15 4-15 10a5 5 0 0 0 5 5c6 0 10-6 10-15Z"/><path d="M4 20 14 10"/>',
  },
  adventure: {
    icon: Mountain, color: "#a64c32",
    shape: '<path d="m2 19 6-10 3 5 4-8 7 13Z"/><path d="m13 10 2 2 2-2"/>',
  },
  food: {
    icon: Coffee, color: "#985631",
    shape: '<path d="M4 9h12v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M7 3v3m5-3v3M3 21h16"/>',
  },
  culture: {
    icon: Landmark, color: "#6d5f86",
    shape: '<path d="m3 8 9-5 9 5v2H3ZM4 21h16M6 13v5m6-5v5m6-5v5"/>',
  },
  relaxation: {
    icon: Waves, color: "#467473",
    shape: '<path d="M2 7c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>',
  },
  art: {
    icon: Palette, color: "#8e5471",
    shape: '<path d="M12 3a9 9 0 1 0 0 18h1.5a1.5 1.5 0 0 0 1-2.6 1.5 1.5 0 0 1 1-2.4H17a4 4 0 0 0 4-4c0-5-4-9-9-9Z"/><path d="M7 12h.01M9 8h.01M14 7h.01M17 10h.01"/>',
  },
  photography: {
    icon: Camera, color: "#596d91",
    shape: '<path d="M3 8h4l2-3h6l2 3h4v11H3Z"/><circle cx="12" cy="13" r="3"/>',
  },
  nightlife: {
    icon: MoonStar, color: "#535775",
    shape: '<path d="M13 21a9 9 0 0 1-9-9 8 8 0 0 1 6-8 8 8 0 0 0 10 10 8 8 0 0 1-7 7Z"/><path d="M18 3v6m-3-3h6"/>',
  },
} satisfies Record<ExperienceCategory, { icon: typeof Leaf; color: string; shape: string }>;
