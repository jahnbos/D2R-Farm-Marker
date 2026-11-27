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

  const filtered = sessions.filter((s) =>
    zoneFilter.trim()
      ? s.zone.toLowerCase().includes(zoneFilter.trim().toLowerCase()) ||
        s.character_name.toLowerCase().includes(zoneFilter.trim().toLowerCase())
      : true
  );

  return (
    <AppShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-[#F3F2EF]">
              Session History
            </h1>
            <p className="mt-1 text-sm text-[#8E8E9E]">
              Review past farming sessions, run averages, and drops.
            </p>
          </div>
          <input
            type="text"
            placeholder="Filter by zone or character..."
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="w-full sm:w-64 rounded-xl border border-[#2A2A35] bg-[#14141A] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-8 text-center text-sm text-[#8E8E9E]">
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
                  className="rounded-2xl border border-[#2A2A35] bg-[#14141A] overflow-hidden"
                >
                  <div
                    onClick={() => toggleExpand(s.id)}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 hover:bg-[#1C1C24]/50 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#F3F2EF]">
                          {s.zone}
                        </span>
                        {s.is_terror_zone && (
                          <span className="inline-flex items-center gap-1 rounded bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-purple-300">
                            <Flame className="h-3 w-3" /> TZ
                          </span>
                        )}
                        <span className="rounded bg-[#0B0B0E] px-1.5 py-0.5 text-[11px] tabular-nums text-[#C7B377]">
                          P{s.player_count}
                        </span>
                        {s.status === "active" && (
                          <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8E8E9E]">
                        <span>
                          {s.character_name} ({s.character_class}) • {s.mf}% MF
                        </span>
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <Clock className="h-3 w-3 shrink-0" />
                          {formatDateTime(s.started_at)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-[#2A2A35]/60 pt-2.5 sm:border-t-0 sm:pt-0 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-sm font-bold tabular-nums text-[#C7B377]">
                          {s.run_count} runs
                        </div>
                        <div className="text-[11px] tabular-nums text-[#8E8E9E]">
                          {formatDuration(Number(s.total_duration_ms))}
                          {avgMs > 0 ? ` (${formatRunTime(avgMs)}/run)` : ""}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-[#1C1C24] px-2.5 py-1 text-xs font-medium tabular-nums text-[#FFA500] whitespace-nowrap">
                          {drops.length} drops
                        </div>

                        {expanded ? (
                          <ChevronUp className="h-4 w-4 text-[#8E8E9E]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[#8E8E9E]" />
                        )}
                      </div>
                    </div>
                  </div>

                  {expanded && (
                    <div className="border-t border-[#2A2A35] bg-[#0B0B0E]/40 p-4 space-y-3">
                      {drops.length === 0 ? (
                        <p className="text-xs text-[#6F6F80]">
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
                                className="flex items-center justify-between gap-3 rounded-xl border border-[#2A2A35] bg-[#14141A] p-2.5"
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
                                      <span className="text-[10px] text-[#8AB4F8]">
                                        Eth
                                      </span>
                                    )}
                                    <span className="text-[11px] tabular-nums text-[#6F6F80]">
                                      Run #{d.run_number}
                                    </span>
                                  </div>
                                  {d.note && (
                                    <p className="text-xs text-[#A1A1B3]">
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
                                    className="h-10 w-10 overflow-hidden rounded-lg border border-[#2A2A35] cursor-pointer"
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/20 cursor-pointer"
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
