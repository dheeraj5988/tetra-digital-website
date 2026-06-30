"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Boxes } from "lucide-react";
import { cn } from "@/lib/utils";
import { CartButton } from "./CartButton";

const links = [
  { href: "#catalog", label: "Catalog" },
  { href: "#categories", label: "Categories" },
  { href: "#proof", label: "Live Proof" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-colors",
        scrolled ? "border-b border-white/10 bg-background/70 backdrop-blur-xl" : "bg-transparent"
      )}
    >
      <nav className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-violetx-500 text-primary-foreground shadow-glow">
            <Boxes className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            Tetra<span className="text-gradient">Digital</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm text-foreground/70 transition-colors hover:bg-white/5 hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/admin"
            className="hidden rounded-lg px-3 py-2 text-sm text-foreground/60 transition-colors hover:text-foreground sm:block"
          >
            Admin
          </a>
          <CartButton />
        </div>
      </nav>
    </header>
  );
}
