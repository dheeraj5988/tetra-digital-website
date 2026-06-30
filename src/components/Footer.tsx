import { Boxes, MessageCircle } from "lucide-react";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919772880079";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-background/60">
      <div className="container grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-violetx-500 text-primary-foreground">
              <Boxes className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold">Tetra Digital Services</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Premium digital subscriptions delivered instantly. Pay securely and
            confirm your order over WhatsApp — no account required.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-bold text-[#0b141a]"
          >
            <MessageCircle className="h-4 w-4" /> Chat with us
          </a>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground/90">Marketplace</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="#catalog" className="hover:text-foreground">All products</a></li>
            <li><a href="#categories" className="hover:text-foreground">Categories</a></li>
            <li><a href="#proof" className="hover:text-foreground">Delivery proofs</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-foreground/90">Support</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><a href="#faq" className="hover:text-foreground">FAQ</a></li>
            <li><a href={`https://wa.me/${WHATSAPP}`} className="hover:text-foreground">WhatsApp</a></li>
            <li><a href="/admin" className="hover:text-foreground">Admin</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6">
        <p className="container text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Tetra Digital Services. All subscriptions are
          provided for personal use. Prices shown are illustrative.
        </p>
      </div>
    </footer>
  );
}
