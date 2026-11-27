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
    const totalRuns = sessions.reduce((acc, s) => acc + s.run_count, 0);
    const totalDurationMs = sessions.reduce(
      (acc, s) => acc + Number(s.total_duration_ms || 0),
      0
    );
    const avgRunMs = totalRuns > 0 ? totalDurationMs / totalRuns : 0;
    const highRunes = drops.filter((d) => d.is_high_rune).length;

    const runeCounts: Record<string, number> = {};
    for (const r of QUICK_TAP_RUNES) {
      runeCounts[r.name] = 0;
    }
    for (const d of drops) {
      if (d.category === "rune" && d.item_name in runeCounts) {
        runeCounts[d.item_name] += 1;
      }
    }

    const zoneMap = new Map<
      string,
      { zone: string; sessions: number; runs: number; durationMs: number; drops: number }
    >();

    const dropsPerSession = new Map<string, number>();
    for (const d of drops) {
      dropsPerSession.set(
        d.session_id,
        (dropsPerSession.get(d.session_id) || 0) + 1
      );
    }

    for (const s of sessions) {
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
      totalDrops: drops.length,
      highRunes,
      runeCounts,
      zoneBreakdown,
    };
  }, [sessions, drops]);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#F3F2EF]">
            Farming Analytics
          </h1>
          <p className="mt-1 text-sm text-[#8E8E9E]">
            Lifetime totals, rune counts, and zone efficiency.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
          </div>
        ) : (
          <>
            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
                <div className="text-[11px] uppercase tracking-wider text-[#8E8E9E]">
                  Total Runs
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-[#C7B377]">
                  {summary.totalRuns}
                </div>
              </div>

              <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
                <div className="text-[11px] uppercase tracking-wider text-[#8E8E9E]">
                  Time Farmed
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-[#F3F2EF]">
                  {formatDuration(summary.totalDurationMs)}
                </div>
              </div>

              <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
                <div className="text-[11px] uppercase tracking-wider text-[#8E8E9E]">
                  Overall Avg / Run
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-[#F3F2EF]">
                  {summary.avgRunMs > 0 ? formatRunTime(summary.avgRunMs) : "—"}
                </div>
              </div>

              <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
                <div className="text-[11px] uppercase tracking-wider text-[#8E8E9E]">
                  Drops / High Runes
                </div>
                <div className="mt-1 text-2xl font-bold tabular-nums text-[#FFA500]">
                  {summary.totalDrops}{" "}
                  <span className="text-sm font-medium text-[#8E8E9E]">
                    ({summary.highRunes} HR)
                  </span>
                </div>
              </div>
            </div>

            {/* High Rune Counter (Pul - Zod) */}
            <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
              <h2 className="mb-3 text-sm font-semibold text-[#F3F2EF]">
                Rune Tracker (Pul – Zod)
              </h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
                {QUICK_TAP_RUNES.map((r) => {
                  const count = summary.runeCounts[r.name] || 0;
                  return (
                    <div
                      key={r.name}
                      className={`rounded-xl border p-2.5 text-center ${
                        count > 0
                          ? "border-[#FFA500]/45 bg-[#FFA500]/10"
                          : "border-[#2A2A35] bg-[#1C1C24]/50 opacity-60"
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#FFA500]">
                        {r.name.replace(" Rune", "")}
                      </div>
                      <div className="mt-0.5 text-lg font-bold tabular-nums text-[#F3F2EF]">
                        {count}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Zone Breakdown */}
            <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
              <h2 className="mb-3 text-sm font-semibold text-[#F3F2EF]">
                Zone Breakdown
              </h2>
              {summary.zoneBreakdown.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#6F6F80]">
                  Complete some runs to see zone statistics.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#2A2A35] text-[11px] uppercase tracking-wider text-[#8E8E9E]">
                        <th className="pb-2 pr-4">Zone</th>
                        <th className="pb-2 pr-4 text-right">Runs</th>
                        <th className="pb-2 pr-4 text-right">Avg / Run</th>
                        <th className="pb-2 pr-4 text-right">Time</th>
                        <th className="pb-2 text-right">Drops</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2A2A35]/60">
                      {summary.zoneBreakdown.map((z) => {
                        const avg = z.runs > 0 ? z.durationMs / z.runs : 0;
                        return (
                          <tr key={z.zone}>
                            <td className="py-2.5 pr-4 font-medium text-[#F3F2EF]">
                              {z.zone}
                            </td>
                            <td className="py-2.5 pr-4 text-right tabular-nums text-[#C7B377]">
                              {z.runs}
                            </td>
                            <td className="py-2.5 pr-4 text-right tabular-nums text-[#A1A1B3]">
                              {avg > 0 ? formatRunTime(avg) : "—"}
                            </td>
                            <td className="py-2.5 pr-4 text-right tabular-nums text-[#A1A1B3]">
                              {formatDuration(z.durationMs)}
                            </td>
                            <td className="py-2.5 text-right tabular-nums text-[#FFA500]">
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
