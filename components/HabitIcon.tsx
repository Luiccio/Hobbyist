import {
  BookOpen,
  Lamp,
  Leaf,
  Library,
  Moon,
  Palmtree,
  Pill,
  Smartphone,
  Sparkles,
  Sunrise,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  moon: Moon,
  phone: Smartphone,
  palmtree: Palmtree,
  sunrise: Sunrise,
  spark: Sparkles,
  book: BookOpen,
  users: Users,
  library: Library,
  leaf: Leaf,
  pill: Pill,
  lamp: Lamp,
};

export const HABIT_ICON_OPTIONS = Object.keys(ICONS);

export function HabitIcon({ name, size = 14 }: { name: string; size?: number }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon size={size} strokeWidth={1.8} />;
}
