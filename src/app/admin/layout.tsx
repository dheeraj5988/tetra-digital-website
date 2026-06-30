import Link from "next/link";
import { Boxes, ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "./actions";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Admin Dashboard" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-violetx-500 text-primary-foreground">
              <Boxes className="h-5 w-5" />
            </span>
            <span className="font-display text-base font-bold">Tetra Admin</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/" target="_blank">
                View store <ExternalLink className="h-4 w-4" />
              </Link>
            </Button>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="container py-8">{children}</main>
    </div>
  );
}
