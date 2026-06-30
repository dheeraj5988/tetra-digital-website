"use client";

import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Zap, Star } from "lucide-react";
import { ParticleBackground } from "./ParticleBackground";
import { Button } from "@/components/ui/button";
import type { DeliveryProof } from "@/lib/types";
import { DeliveryTicker } from "./DeliveryTicker";

export function Hero({ proofs }: { proofs: DeliveryProof[] }) {
  return (
    <section className="relative overflow-hidden">
      {/* Particle canvas + aurora gradient */}
      <div className="absolute inset-0 -z-10">
        <ParticleBackground className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-aurora" />
        <div className="absolute inset-0 bg-grid [background-size:42px_42px] opacity-40" />
      </div>

      <div className="container flex flex-col items-center pt-20 pb-12 text-center sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs text-foreground/80"
        >
          <Star className="h-3.5 w-3.5 text-amber-400" />
          Trusted by 25,000+ happy customers
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mt-6 max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl"
        >
          Premium digital subscriptions,
          <br />
          <span className="text-gradient">delivered in minutes.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="mt-5 max-w-xl text-balance text-base text-muted-foreground sm:text-lg"
        >
          OTT, music, AI tools, design suites & more — at unbeatable prices.
          Add to cart and check out instantly over WhatsApp. No account needed.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18 }}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button asChild size="lg" className="btn-glow">
            <a href="#catalog">
              Browse the catalog <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#categories">Explore categories</a>
          </Button>
        </motion.div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-brand-300" /> Instant delivery</span>
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-400" /> Secure & verified</span>
          <span className="flex items-center gap-2"><Star className="h-4 w-4 text-amber-400" /> 4.9/5 rating</span>
        </div>
      </div>

      {/* Live ticker pinned under the hero */}
      <div className="border-y border-white/10 bg-background/40 backdrop-blur-sm">
        <div className="container py-2">
          <DeliveryTicker proofs={proofs} />
        </div>
      </div>
    </section>
  );
}
