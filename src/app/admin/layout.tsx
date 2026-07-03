import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "./actions";
import { Button } from "@/components/ui/button";
import { LogoTile } from "@/components/Logo";

export const metadata = { title: "Admin Dashboard" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2.5">
            <LogoTile className="h-9 w-9" />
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
