import { Bookmark, Compass, Map, Route, Sparkles } from "lucide-react";

export const exploreLinks = [
  { label: "Discover", href: "/discover", icon: Compass },
  { label: "Plan my day", href: "/plan", icon: Route },
  { label: "Surprise me", href: "/adventure", icon: Sparkles },
  { label: "Map", href: "/map", icon: Map },
];

export const mobileLinks = [...exploreLinks, { label: "Saved", href: "/saved", icon: Bookmark }];

export function isActiveRoute(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`) || (href === "/discover" && path.startsWith("/places/"));
}
