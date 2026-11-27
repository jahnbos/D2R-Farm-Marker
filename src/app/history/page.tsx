"use client";

import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Trash2,
  Loader2,
  Clock,
  Flame,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ImageLightbox } from "@/components/ImageLightbox";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  CATEGORY_META,
  DIFFICULTY_META,
  type Difficulty,
  type FarmingSession,
  type ItemDrop,
} from "@/lib/types";
import { formatDateTime, formatDuration, formatRunTime } from "@/lib/format";

export default function HistoryPage() {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [sessions, setSessions] = useState<FarmingSession[]>([]);
  const [dropsBySession, setDropsBySession] = useState<Record<string, ItemDrop[]>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);
  const [zoneFilter, setZoneFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "all">("all");
  const [modeFilter, setModeFilter] = useState<"all" | "sc" | "hc">("all");

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;

    async function load() {
      const supabase = createClient();
      const [{ data: sessionRows }, { data: dropRows }] = await Promise.all([
        supabase
          .from("sessions")
          .select("*")
          .order("started_at", { ascending: false })
          .limit(100),
        supabase
          .from("drops")
          .select("*")
          .order("dropped_at", { ascending: false }),
      ]);

      if (cancelled) return;

      const grouped: Record<string, ItemDrop[]> = {};
      for (const d of (dropRows || []) as ItemDrop[]) {
        if (!grouped[d.session_id]) grouped[d.session_id] = [];
        grouped[d.session_id].push(d);
      }

      setSessions((sessionRows || []) as FarmingSession[]);
      setDropsBySession(grouped);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [configured]);

  async function toggleExpand(sessionId: string) {
    if (expandedId === sessionId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(sessionId);

    const drops = dropsBySession[sessionId] || [];
    const paths = drops
      .map((d) => d.image_path)
      .filter((p): p is string => Boolean(p))
      .filter((p) => !signedUrls[p]);

    if (paths.length > 0) {
      const supabase = createClient();
      const next: Record<string, string> = {};
      await Promise.all(
        paths.map(async (path) => {
          const { data } = await supabase.storage
            .from("drop-screenshots")
            .createSignedUrl(path, 3600);
          if (data?.signedUrl) next[path] = data.signedUrl;
        })
      );
      setSignedUrls((prev) => ({ ...prev, ...next }));
    }
  }

  async function handleDeleteSession(session: FarmingSession) {
    const supabase = createClient();
    const drops = dropsBySession[session.id] || [];
    const paths = drops
      .map((d) => d.image_path)
      .filter((p): p is string => Boolean(p));

    if (paths.length > 0) {
      await supabase.storage.from("drop-screenshots").remove(paths);
    }
    await supabase.from("sessions").delete().eq("id", session.id);
    setSessions((prev) => prev.filter((s) => s.id !== session.id));
  }

  const filtered = sessions.filter((s) => {
    if (modeFilter === "hc" && !s.is_hardcore) return false;
    if (modeFilter === "sc" && s.is_hardcore) return false;
    const sessDiff = s.difficulty || "hell";
    if (difficultyFilter !== "all" && sessDiff !== difficultyFilter) return false;
    if (zoneFilter.trim()) {
      const q = zoneFilter.trim().toLowerCase();
      if (
        !s.zone.toLowerCase().includes(q) &&
        !s.character_name.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="space-y-3">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-white">
              Session History
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Filter by zone or character..."
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="flex-1 min-w-[180px] border border-[#262626] bg-[#0B0B0B] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
            />
            <select
              value={difficultyFilter}
              onChange={(e) =>
                setDifficultyFilter(e.target.value as Difficulty | "all")
              }
              className="border border-[#262626] bg-[#0B0B0B] px-3 py-2 font-mono text-xs uppercase tracking-wider text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
            >
              <option value="all">All Diff</option>
              <option value="hell">Hell</option>
              <option value="nightmare">Nightmare</option>
              <option value="normal">Normal</option>
            </select>
            <div className="flex border border-[#262626] bg-[#0B0B0B]">
              {(["all", "sc", "hc"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeFilter(m)}
                  className={`px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wider cursor-pointer ${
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
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-[#262626] bg-[#0B0B0B] p-8 text-center font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
            No farming sessions found yet.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((s) => {
              const drops = dropsBySession[s.id] || [];
              const expanded = expandedId === s.id;
              const avgMs =
                s.run_count > 0 ? Number(s.total_duration_ms) / s.run_count : 0;

              return (
                <div
                  key={s.id}
                  className="border border-[#262626] bg-[#0B0B0B] overflow-hidden"
                >
                  <div
                    onClick={() => toggleExpand(s.id)}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 hover:bg-[#141414]/80 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-white">
                          {s.zone}
                        </span>
                        {(() => {
                          const diffMeta =
                            DIFFICULTY_META[s.difficulty || "hell"];
                          return (
                            <span
                              style={{
                                color: diffMeta.color,
                                backgroundColor: diffMeta.bg,
                                borderColor: diffMeta.border,
                              }}
                              className="border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase"
                            >
                              {diffMeta.shortLabel}
                            </span>
                          );
                        })()}
                        {s.is_terror_zone && (
                          <span className="inline-flex items-center gap-1 bg-purple-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-purple-300">
                            <Flame className="h-3 w-3" /> TZ
                          </span>
                        )}
                        <span className="border border-[#262626] bg-black px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[#C7B377]">
                          P{s.player_count}
                        </span>
                        {s.is_hardcore && (
                          <span className="border border-red-500/50 bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-red-400">
                            HC
                          </span>
                        )}
                        {s.status === "active" && (
                          <span className="bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-300">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#A1A1AA]">
                        <span>
                          {s.character_name} ({s.character_class}) • {s.mf}% MF
                        </span>
                        <span className="inline-flex items-center gap-1 whitespace-nowrap text-[#71717A]">
                          <Clock className="h-3 w-3 shrink-0" />
                          {formatDateTime(s.started_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-[#262626] pt-2.5 sm:border-t-0 sm:pt-0 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="font-mono text-sm font-bold tabular-nums text-[#C7B377]">
                          {s.run_count} RUNS
                        </div>
                        <div className="font-mono text-[11px] tabular-nums text-[#A1A1AA]">
                          {formatDuration(Number(s.total_duration_ms))}
                          {avgMs > 0 ? ` (${formatRunTime(avgMs)}/run)` : ""}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="border border-[#262626] bg-[#141414] px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-[#FFA500] whitespace-nowrap">
                          {drops.length} DROPS
                        </div>

                        {expanded ? (
                          <ChevronUp className="h-4 w-4 text-[#A1A1AA]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[#A1A1AA]" />
                        )}
                      </div>
                    </div>
                  </div>

                  {expanded && (
                    <div className="border-t border-[#262626] bg-black p-4 space-y-3">
                      {drops.length === 0 ? (
                        <p className="font-mono text-xs uppercase tracking-wider text-[#71717A]">
                          No drops logged in this session.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {drops.map((d) => {
                            const meta = CATEGORY_META[d.category];
                            const thumb = d.image_path
                              ? signedUrls[d.image_path]
                              : null;
                            return (
                              <div
                                key={d.id}
                                className="flex items-center justify-between gap-3 border border-[#262626] bg-[#0B0B0B] p-2.5"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span
                                      className="text-sm font-medium"
                                      style={{ color: meta.color }}
                                    >
                                      {d.item_name}
                                    </span>
                                    {d.is_ethereal && (
                                      <span className="font-mono text-[10px] uppercase text-[#8AB4F8]">
                                        Eth
                                      </span>
                                    )}
                                    <span className="font-mono text-[11px] tabular-nums text-[#71717A]">
                                      Run #{d.run_number}
                                    </span>
                                  </div>
                                  {d.note && (
                                    <p className="text-xs text-[#A1A1AA]">
                                      {d.note}
                                    </p>
                                  )}
                                </div>
                                {thumb && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setLightbox({
                                        src: thumb,
                                        title: d.item_name,
                                      })
                                    }
                                    className="h-10 w-10 overflow-hidden border border-[#262626] cursor-pointer"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={thumb}
                                      alt={d.item_name}
                                      className="h-full w-full object-cover"
                                    />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => handleDeleteSession(s)}
                          className="inline-flex items-center gap-1.5 border border-red-500/35 bg-red-500/10 px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-red-300 hover:bg-red-500/20 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete Session
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ImageLightbox
        src={lightbox?.src ?? null}
        title={lightbox?.title}
        onClose={() => setLightbox(null)}
      />
    </AppShell>
  );
}
