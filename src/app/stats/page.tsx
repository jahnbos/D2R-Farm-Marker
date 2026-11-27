"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { QUICK_TAP_RUNES } from "@/data/d2r-items";
import type { FarmingSession, ItemDrop } from "@/lib/types";
import { formatDuration, formatRunTime } from "@/lib/format";

export default function StatsPage() {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [sessions, setSessions] = useState<FarmingSession[]>([]);
  const [drops, setDrops] = useState<ItemDrop[]>([]);
  const [modeFilter, setModeFilter] = useState<"all" | "sc" | "hc">("all");

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;

    async function load() {
      const supabase = createClient();
      const [{ data: sessionRows }, { data: dropRows }] = await Promise.all([
        supabase.from("sessions").select("*"),
        supabase.from("drops").select("*"),
      ]);

      if (!cancelled) {
        setSessions((sessionRows || []) as FarmingSession[]);
        setDrops((dropRows || []) as ItemDrop[]);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [configured]);

  const summary = useMemo(() => {
    const filteredSessions = sessions.filter((s) => {
      if (modeFilter === "hc") return Boolean(s.is_hardcore);
      if (modeFilter === "sc") return !s.is_hardcore;
      return true;
    });
    const sessionIds = new Set(filteredSessions.map((s) => s.id));
    const filteredDrops = drops.filter((d) => sessionIds.has(d.session_id));

    const totalRuns = filteredSessions.reduce((acc, s) => acc + s.run_count, 0);
    const totalDurationMs = filteredSessions.reduce(
      (acc, s) => acc + Number(s.total_duration_ms || 0),
      0
    );
    const avgRunMs = totalRuns > 0 ? totalDurationMs / totalRuns : 0;
    const highRunes = filteredDrops.filter((d) => d.is_high_rune).length;

    const runeCounts: Record<string, number> = {};
    for (const r of QUICK_TAP_RUNES) {
      runeCounts[r.name] = 0;
    }
    for (const d of filteredDrops) {
      if (d.category === "rune" && d.item_name in runeCounts) {
        runeCounts[d.item_name] += 1;
      }
    }

    const zoneMap = new Map<
      string,
      { zone: string; sessions: number; runs: number; durationMs: number; drops: number }
    >();

    const dropsPerSession = new Map<string, number>();
    for (const d of filteredDrops) {
      dropsPerSession.set(
        d.session_id,
        (dropsPerSession.get(d.session_id) || 0) + 1
      );
    }

    for (const s of filteredSessions) {
      const existing = zoneMap.get(s.zone) || {
        zone: s.zone,
        sessions: 0,
        runs: 0,
        durationMs: 0,
        drops: 0,
      };
      existing.sessions += 1;
      existing.runs += s.run_count;
      existing.durationMs += Number(s.total_duration_ms || 0);
      existing.drops += dropsPerSession.get(s.id) || 0;
      zoneMap.set(s.zone, existing);
    }

    const zoneBreakdown = Array.from(zoneMap.values()).sort(
      (a, b) => b.runs - a.runs
    );

    return {
      totalRuns,
      totalDurationMs,
      avgRunMs,
      totalDrops: filteredDrops.length,
      highRunes,
      runeCounts,
      zoneBreakdown,
    };
  }, [sessions, drops, modeFilter]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-white">
            Farming Analytics
          </h1>
          <div className="flex border border-[#262626] bg-[#0B0B0B]">
            {(["all", "sc", "hc"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                  modeFilter === m
                    ? m === "hc"
                      ? "bg-red-500/20 text-red-400"
                      : "bg-[#C7B377]/20 text-[#C7B377]"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
          </div>
        ) : (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="border border-[#262626] bg-[#0B0B0B] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                  Total Runs
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#C7B377]">
                  {summary.totalRuns}
                </div>
              </div>

              <div className="border border-[#262626] bg-[#0B0B0B] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                  Time Farmed
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                  {formatDuration(summary.totalDurationMs)}
                </div>
              </div>

              <div className="border border-[#262626] bg-[#0B0B0B] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                  Overall Avg / Run
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
                  {summary.avgRunMs > 0 ? formatRunTime(summary.avgRunMs) : "—"}
                </div>
              </div>

              <div className="border border-[#262626] bg-[#0B0B0B] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                  Drops / High Runes
                </div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#FFA500]">
                  {summary.totalDrops}{" "}
                  <span className="text-sm font-medium text-[#A1A1AA]">
                    ({summary.highRunes} HR)
                  </span>
                </div>
              </div>
            </div>

            {/* High Rune Counter (Pul - Zod) */}
            <div className="border border-[#262626] bg-[#0B0B0B] p-4">
              <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#E4E4E7]">
                Rune Tracker (Pul – Zod)
              </h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
                {QUICK_TAP_RUNES.map((r) => {
                  const count = summary.runeCounts[r.name] || 0;
                  return (
                    <div
                      key={r.name}
                      className={`border p-2.5 text-center ${
                        count > 0
                          ? "border-[#FFA500]/50 bg-[#FFA500]/10"
                          : "border-[#262626] bg-[#141414]/60 opacity-55"
                      }`}
                    >
                      <div className="font-mono text-xs font-semibold uppercase text-[#FFA500]">
                        {r.name.replace(" Rune", "")}
                      </div>
                      <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-white">
                        {count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Zone Breakdown */}
            <div className="border border-[#262626] bg-[#0B0B0B] p-4">
              <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#E4E4E7]">
                Zone Breakdown
              </h2>
              {summary.zoneBreakdown.length === 0 ? (
                <p className="py-6 text-center font-mono text-xs uppercase tracking-wider text-[#71717A]">
                  Complete some runs to see zone statistics.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#262626] font-mono text-[11px] uppercase tracking-wider text-[#A1A1AA]">
                        <th className="pb-2 pr-4">Zone</th>
                        <th className="pb-2 pr-4 text-right">Runs</th>
                        <th className="pb-2 pr-4 text-right">Avg / Run</th>
                        <th className="pb-2 pr-4 text-right">Time</th>
                        <th className="pb-2 text-right">Drops</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#262626]/70">
                      {summary.zoneBreakdown.map((z) => {
                        const avg = z.runs > 0 ? z.durationMs / z.runs : 0;
                        return (
                          <tr key={z.zone}>
                            <td className="py-2.5 pr-4 font-medium text-white">
                              {z.zone}
                            </td>
                            <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[#C7B377]">
                              {z.runs}
                            </td>
                            <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[#A1A1AA]">
                              {avg > 0 ? formatRunTime(avg) : "—"}
                            </td>
                            <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[#A1A1AA]">
                              {formatDuration(z.durationMs)}
                            </td>
                            <td className="py-2.5 text-right font-mono tabular-nums text-[#FFA500]">
                              {z.drops}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
