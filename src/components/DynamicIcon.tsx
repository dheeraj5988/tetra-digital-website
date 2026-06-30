"use client";

import {
  Tv,
  Music,
  Sparkles,
  PenTool,
  Rocket,
  Gamepad2,
  ShieldCheck,
  GraduationCap,
  Package,
  type LucideIcon,
} from "lucide-react";

// Whitelist the icons referenced by categories. Avoids shipping the whole
// Lucide set and keeps tree-shaking effective.
const REGISTRY: Record<string, LucideIcon> = {
  Tv,
  Music,
  Sparkles,
  PenTool,
  Rocket,
  Gamepad2,
  ShieldCheck,
  GraduationCap,
  Package,
};

export function DynamicIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = REGISTRY[name] ?? Package;
  return <Icon className={className} aria-hidden="true" />;
}
