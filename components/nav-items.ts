import { BookOpen, Camera, ChefHat, Home, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; primary?: boolean };

export const NAV_ITEMS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/snap", label: "Snap", icon: Camera, primary: true },
  { href: "/cook", label: "Cook", icon: ChefHat },
  { href: "/guides", label: "Guides", icon: BookOpen },
];

export function isActive(pathname: string, href: string) {
  if (href === "/guides") return pathname.startsWith("/guides") || pathname.startsWith("/recipes");
  return pathname === href || pathname.startsWith(href + "/");
}
