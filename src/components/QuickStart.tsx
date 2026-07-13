"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  MessageCircle,
  Sparkles,
  Zap,
  X,
  ChevronRight,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { Button } from "@/components/ui/button";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { formatPaise } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { Category, Product } from "@/lib/types";

const DISMISS_KEY = "tetra-quickstart-v1";
const DISMISS_HOURS = 12;

type Step = "grid" | "software" | "form" | "success";
interface Selection {
  type: "PRODUCT" | "CATEGORY";
  name: string;
  slug?: string;
  product?: Product;
}

// The two software category slugs surfaced in the bottom row.
const SOFTWARE_SLUGS = ["ai-tools", "design-creative", "productivity"];

export function QuickStart({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("grid");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bySlug = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => map.set(p.slug, p));
    return map;
  }, [products]);

  // The four OTT tiles (top two rows), in the requested order.
  const ottTiles = useMemo(
    () =>
      [
        "netflix-premium-4k",
        "amazon-prime-video",
        "zee5-premium",
        "jiohotstar-super",
      ]
        .map((s) => bySlug.get(s))
        .filter((p): p is Product => Boolean(p)),
    [bySlug]
  );

  const softwareProducts = useMemo(
    () => products.filter((p) => SOFTWARE_SLUGS.includes(p.categorySlug ?? "")),
    [products]
  );

  // Show on first visit (after a short beat) unless recently dismissed.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DISMISS_KEY);
      if (raw) {
        const ts = Number(raw);
        if (Date.now() - ts < DISMISS_HOURS * 3600_000) return;
      }
    } catch {
      /* ignore */
    }
    const t = setTimeout(() => setOpen(true), 900);
    return () => clearTimeout(t);
  }, []);

  const remember = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
  };

  const close = () => {
    setOpen(false);
    remember();
  };

  const scrollToCatalog = () => {
    close();
    setTimeout(() => {
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
    }, 150);
  };

  const pickProduct = (product: Product) => {
    setSelection({ type: "PRODUCT", name: product.name, slug: product.slug, product });
    setError(null);
    setStep("form");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selection) return;
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          interest: selection.name,
          interestType: selection.type,
          productSlug: selection.slug,
        }),
      });
      remember();
      setStep("success");
    } catch {
      // Even if saving fails we let them continue to WhatsApp.
      setStep("success");
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = useMemo(() => {
    const plan = selection?.name ?? "a subscription";
    const priceLine = selection?.product
      ? ` (${formatPaise(selection.product.pricePaise, { compact: true })})`
      : "";
    const msg =
      `*Tetra Digital Services — Enquiry*\n` +
      `I'm interested in *${plan}*${priceLine}.\n` +
      (phone ? `My number: ${phone}\n` : "") +
      `Please share the details.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }, [selection, phone]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* overlay */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={close}
            aria-hidden="true"
          />

          {/* sheet / card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick start"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-border bg-card/95 backdrop-blur-2xl sm:max-w-lg sm:rounded-3xl"
          >
            {/* header */}
            <div className="relative shrink-0 overflow-hidden border-b border-border p-5 pb-4">
              <div className="absolute inset-0 -z-10 bg-aurora opacity-70" />
              <button
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              >
                <X className="h-4.5 w-4.5" />
              </button>

              {step !== "grid" && step !== "success" && (
                <button
                  onClick={() => setStep(step === "form" && selection?.type === "PRODUCT" ? "grid" : "grid")}
                  className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              )}

              <div className="flex items-center gap-2 text-brand-300">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                  {step === "success" ? "You're all set" : "Fast checkout"}
                </span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold leading-tight">
                {step === "grid" && "Pick a plan, get it in minutes"}
                {step === "software" && "Choose a software plan"}
                {step === "form" && "Almost there — where do we send it?"}
                {step === "success" && "Request received 🎉"}
              </h2>
              {step === "grid" && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Tap a subscription — we&apos;ll grab your number so we can reserve the deal.
                </p>
              )}
            </div>

            {/* body */}
            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <AnimatePresence mode="wait">
                {/* STEP: GRID */}
                {step === "grid" && (
                  <motion.div
                    key="grid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-2 gap-3"
                  >
                    {ottTiles.map((p) => (
                      <TileButton key={p.id} onClick={() => pickProduct(p)}>
                        <BrandLogo slug={p.slug} name={p.name} size="md" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{p.name.replace(/ (Premium|Super|Video)( 4K)?$/i, "")}</p>
                          <p className="text-xs text-brand-200">
                            from {formatPaise(p.pricePaise, { compact: true })}
                          </p>
                        </div>
                      </TileButton>
                    ))}

                    {/* bottom row: software interest probes */}
                    <TileButton
                      onClick={() => {
                        setSelection({ type: "CATEGORY", name: "AI Tools", slug: "ai-tools" });
                        setStep("software");
                      }}
                      accent
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-violetx-500 text-white">
                        <Sparkles className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">AI Tools</p>
                        <p className="text-xs text-muted-foreground">ChatGPT, Claude…</p>
                      </div>
                    </TileButton>

                    <TileButton
                      onClick={() => {
                        setSelection({ type: "CATEGORY", name: "Software & Apps", slug: "software" });
                        setStep("software");
                      }}
                      accent
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white">
                        <Zap className="h-6 w-6" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">Software &amp; Apps</p>
                        <p className="text-xs text-muted-foreground">Canva, MS 365…</p>
                      </div>
                    </TileButton>
                  </motion.div>
                )}

                {/* STEP: SOFTWARE LIST */}
                {step === "software" && (
                  <motion.div
                    key="software"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-2"
                  >
                    {softwareProducts.slice(0, 8).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => pickProduct(p)}
                        className="flex w-full items-center gap-3 rounded-2xl border border-border bg-foreground/[0.03] p-3 text-left transition-colors hover:border-brand-400/50 hover:bg-foreground/[0.06]"
                      >
                        <BrandLogo slug={p.slug} name={p.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{p.name}</p>
                          <p className="text-xs text-muted-foreground">{p.duration}</p>
                        </div>
                        <span className="text-sm font-semibold text-brand-200">
                          {formatPaise(p.pricePaise, { compact: true })}
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    ))}
                  </motion.div>
                )}

                {/* STEP: FORM */}
                {step === "form" && selection && (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    onSubmit={submit}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-3 rounded-2xl border border-border bg-foreground/[0.03] p-3">
                      {selection.product ? (
                        <BrandLogo slug={selection.product.slug} name={selection.product.name} size="md" />
                      ) : (
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-violetx-500 text-white">
                          <Sparkles className="h-6 w-6" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{selection.name}</p>
                        {selection.product && (
                          <p className="text-sm text-brand-200">
                            {formatPaise(selection.product.pricePaise, { compact: true })} · {selection.product.duration}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="qs-phone" className="text-sm font-medium text-foreground/90">
                        Your WhatsApp number
                      </label>
                      <div className="flex items-center rounded-xl border border-border bg-foreground/[0.03] focus-within:ring-2 focus-within:ring-ring">
                        <span className="pl-4 pr-2 text-sm text-muted-foreground">+91</span>
                        <input
                          id="qs-phone"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                          autoFocus
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 10))}
                          placeholder="98765 43210"
                          className="h-11 w-full bg-transparent pr-4 text-sm outline-none placeholder:text-muted-foreground"
                        />
                      </div>
                      {error && <p className="text-sm text-red-400">{error}</p>}
                      <p className="text-xs text-muted-foreground">
                        We&apos;ll reserve this deal and message you the payment options.
                      </p>
                    </div>

                    <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Reserving…
                        </>
                      ) : (
                        <>
                          Reserve my deal <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </motion.form>
                )}

                {/* STEP: SUCCESS */}
                {step === "success" && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-4 py-4 text-center"
                  >
                    <span className="grid h-16 w-16 place-items-center rounded-full bg-emerald-500/15">
                      <Check className="h-8 w-8 text-emerald-400" />
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold">
                        We&apos;ve reserved <span className="text-gradient">{selection?.name}</span>
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Our team will reach out shortly. Want it instantly? Message us now.
                      </p>
                    </div>
                    <Button asChild variant="whatsapp" size="lg" className="w-full">
                      <a href={whatsappHref} target="_blank" rel="noopener noreferrer" onClick={close}>
                        <MessageCircle className="h-5 w-5" /> Continue on WhatsApp
                      </a>
                    </Button>
                    <button
                      onClick={scrollToCatalog}
                      className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Browse the full catalog
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* footer — "other subscriptions" escape hatch */}
            {step === "grid" && (
              <div className="shrink-0 border-t border-border p-4">
                <button
                  onClick={scrollToCatalog}
                  className="flex w-full items-center justify-center gap-1.5 text-sm font-medium text-brand-200 transition-colors hover:text-brand-100"
                >
                  See all other subscriptions <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TileButton({
  children,
  onClick,
  accent,
}: {
  children: React.ReactNode;
  onClick: () => void;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-2xl border p-3 text-left transition-all active:scale-[0.98]",
        accent
          ? "border-border bg-foreground/[0.03] hover:border-violetx-500/50 hover:bg-foreground/[0.06]"
          : "border-border bg-foreground/[0.03] hover:border-brand-400/50 hover:bg-foreground/[0.06]"
      )}
    >
      {children}
    </button>
  );
}
