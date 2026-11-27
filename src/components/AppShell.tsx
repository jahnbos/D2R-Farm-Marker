"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Flame,
  History,
  Gem,
  BarChart3,
  Users,
  LogOut,
  AlertTriangle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const NAV_ITEMS = [
  { href: "/", label: "Farm", icon: Flame },
  { href: "/history", label: "History", icon: History },
  { href: "/drops", label: "Drops", icon: Gem },
  { href: "/stats", label: "Stats", icon: BarChart3 },
  { href: "/characters", label: "Chars", icon: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const configured = isSupabaseConfigured();

  async function handleSignOut() {
    if (!configured) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-[#F3F2EF] md:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 border-r border-[#2A2A35] bg-[#14141A]">
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-[#2A2A35]">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C7B377]/15 border border-[#C7B377]/40 text-[#C7B377]">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-wide text-[#C7B377]">
              D2R FARM
            </div>
            <div className="text-[11px] text-[#8E8E9E]">Sanctuary Tracker</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#C7B377]/15 text-[#C7B377] border border-[#C7B377]/30"
                    : "text-[#A1A1B3] hover:bg-[#1C1C24] hover:text-[#F3F2EF] border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#2A2A35] p-3">
          {configured ? (
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#A1A1B3] hover:bg-[#1C1C24] hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          ) : (
            <Link
              href="/login"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#C7B377] hover:bg-[#1C1C24]"
            >
              <AlertTriangle className="h-4 w-4" />
              Setup Required
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:pl-60 pb-20 md:pb-8">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#2A2A35] bg-[#14141A]/90 px-4 py-3 backdrop-blur md:hidden">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-[#C7B377]" />
            <span className="text-sm font-semibold tracking-wide text-[#C7B377]">
              D2R FARM
            </span>
          </div>
          {configured && (
            <button
              onClick={handleSignOut}
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-[#A1A1B3] hover:bg-[#1C1C24] hover:text-red-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </header>

        {!configured && (
          <div className="mx-auto max-w-4xl px-4 pt-4">
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-300">
                  Supabase is not configured yet
                </p>
                <p className="mt-1 text-xs text-amber-200/80">
                  Copy <code className="rounded bg-black/40 px-1 py-0.5">.env.example</code> to{" "}
                  <code className="rounded bg-black/40 px-1 py-0.5">.env.local</code>, add your
                  Supabase URL and Anon Key, and run{" "}
                  <code className="rounded bg-black/40 px-1 py-0.5">supabase/schema.sql</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-4xl px-4 py-5 md:px-8 md:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#2A2A35] bg-[#14141A]/95 px-2 py-1.5 backdrop-blur md:hidden pb-[max(0.375rem,env(safe-area-inset-bottom))]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? "text-[#C7B377]"
                  : "text-[#8E8E9E] hover:text-[#F3F2EF]"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
