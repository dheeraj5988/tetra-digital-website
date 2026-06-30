import { loginAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Boxes } from "lucide-react";

export const metadata = { title: "Admin Login" };

export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: { error?: string; from?: string };
}) {
  const error = searchParams?.error;
  const from = searchParams?.from ?? "/admin";

  return (
    <div className="grid min-h-screen place-items-center bg-aurora px-4">
      <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-card/80 p-8 backdrop-blur-xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-violetx-500 text-primary-foreground shadow-glow">
            <Boxes className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold">Tetra Admin</h1>
          <p className="text-sm text-muted-foreground">Sign in to manage the catalog</p>
        </div>

        <form action={loginAction} className="space-y-4">
          <input type="hidden" name="from" value={from} />
          <div className="space-y-1.5">
            <Label htmlFor="password">Admin password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              placeholder="••••••••••••"
            />
          </div>
          {error && (
            <p className="text-sm text-red-400">Incorrect password. Try again.</p>
          )}
          <Button type="submit" className="w-full" size="lg">
            <Lock className="h-4 w-4" /> Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Set <code className="text-foreground/80">ADMIN_PASSWORD</code> in your environment.
        </p>
      </div>
    </div>
  );
}
