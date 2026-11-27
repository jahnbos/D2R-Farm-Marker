"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { D2RLogo } from "@/components/D2RLogo";

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="w-full max-w-sm border border-[#262626] bg-[#0B0B0B] p-6 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center bg-[#C7B377] text-black">
            <D2RLogo className="h-8 w-8" />
          </div>
          <h1 className="font-mono text-lg font-semibold uppercase tracking-wider text-white">
            D2R FARM MARKER
          </h1>
          <p className="mt-1 font-mono text-xs text-[#A1A1AA]">
            Sign in to sync your runs and drops
          </p>
        </div>

        {!configured && (
          <div className="mb-4 border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            Configure <code className="bg-black/40 px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="bg-black/40 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in{" "}
            <code className="bg-black/40 px-1">.env.local</code> first.
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#262626] bg-[#141414] py-2.5 pl-10 pr-3 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#262626] bg-[#141414] py-2.5 pl-10 pr-3 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !configured}
            className="w-full rounded-[6px] bg-[#C7B377] py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-black hover:bg-[#d5c38b] disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Signing in..." : "Enter Sanctuary"}
          </button>
        </form>
      </div>
    </div>
  );
}
