"use client";

import type { CSSProperties } from "react";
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
  ChevronRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { D2RLogo } from "@/components/D2RLogo";

const NAV_ITEMS = [
  { href: "/", label: "FARM", icon: Flame, accent: "#C7B377" },
  { href: "/history", label: "HISTORY", icon: History, accent: "#00C400" },
  { href: "/drops", label: "DROPS", icon: Gem, accent: "#FFA500" },
  { href: "/stats", label: "STATS", icon: BarChart3, accent: "#60A5FA" },
  { href: "/characters", label: "CHARS", icon: Users, accent: "#C084FC" },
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
    <div className="min-h-screen bg-black text-[#F3F2EF]">
      {/* Architectural Centered Rail */}
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col border-[#262626] md:border-x">
        {/* Desktop Plasticity-Style Top Navbar */}
        <header className="hidden md:flex items-center justify-between gap-4 border-b border-[#262626] bg-black px-5 py-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
            aria-label="D2R Farm Home"
          >
            <span className="flex h-8 w-8 items-center justify-center bg-[#C7B377] text-black">
              <D2RLogo className="h-5 w-5" />
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
              D2R FARM
            </span>
          </Link>

          <nav className="flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-active={active}
                  style={{ "--nav-accent": item.accent } as CSSProperties}
                  className="plasticity-nav-cell flex h-[38px] items-center gap-2 px-3 font-mono text-xs font-medium uppercase tracking-tight"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-[2px]"
                    style={{ backgroundColor: item.accent }}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div>
            {configured ? (
              <button
                onClick={handleSignOut}
                className="flex h-[32px] items-center gap-1 rounded-[6px] border border-[#262626] bg-[#171717] px-3 font-mono text-[11px] font-medium uppercase tracking-tight text-[#A1A1AA] hover:border-red-500/60 hover:bg-red-500/15 hover:text-red-400 cursor-pointer"
              >
                <span>SIGN OUT</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <Link
                href="/login"
                className="flex h-[32px] items-center gap-1 rounded-[6px] bg-[#C7B377] px-3 font-mono text-[11px] font-semibold uppercase tracking-tight text-black hover:bg-[#d5c38b]"
              >
                <span>SETUP</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </header>

        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#262626] bg-black/95 px-4 py-3 backdrop-blur md:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center bg-[#C7B377] text-black">
              <D2RLogo className="h-4 w-4" />
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white">
              D2R FARM
            </span>
          </Link>
          {configured && (
            <button
              onClick={handleSignOut}
              aria-label="Sign out"
              className="flex items-center gap-1 rounded-[6px] border border-[#262626] bg-[#171717] px-2.5 py-1.5 font-mono text-[11px] uppercase text-[#A1A1AA] hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>OUT</span>
            </button>
          )}
        </header>

        {/* Setup Warning Strip (Plasticity sharp-banner style) */}
        {!configured && (
          <div className="border-b border-[#262626] bg-[#C7B377] px-4 py-2.5 text-black">
            <div className="flex items-center gap-2 font-mono text-xs">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                SUPABASE NOT CONFIGURED — Copy{" "}
                <code className="underline">.env.example</code> to{" "}
                <code className="underline">.env.local</code> and run{" "}
                <code className="underline">supabase/schema.sql</code>.
              </span>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 px-4 py-5 pb-24 md:px-6 md:py-7 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Plasticity-Style Boxed Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#262626] bg-black md:hidden pb-[env(safe-area-inset-bottom)]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              data-active={active}
              style={{ "--nav-accent": item.accent } as CSSProperties}
              className="plasticity-nav-cell flex flex-col items-center justify-center gap-1 border-t-0 py-2.5 font-mono text-[10px] font-medium uppercase tracking-tight"
            >
              <span className="flex items-center gap-1">
                <span
                  className="h-1.5 w-1.5 rounded-[1px]"
                  style={{ backgroundColor: item.accent }}
                />
                <Icon className="h-4 w-4" />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
