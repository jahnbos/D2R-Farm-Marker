"use client";

import { useEffect, useState } from "react";
import { Search, Loader2, Trash2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ImageLightbox } from "@/components/ImageLightbox";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  CATEGORY_META,
  type DropCategory,
  type FarmingSession,
  type ItemDrop,
} from "@/lib/types";
import { formatDateTime } from "@/lib/format";

interface DropWithSession extends ItemDrop {
  session?: Pick<FarmingSession, "zone" | "character_name" | "mf" | "player_count">;
}

export default function DropsPage() {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [drops, setDrops] = useState<DropWithSession[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<DropCategory | "all">("all");
  const [hrOnly, setHrOnly] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;

    async function load() {
      const supabase = createClient();
      const [{ data: dropRows }, { data: sessionRows }] = await Promise.all([
        supabase
          .from("drops")
          .select("*")
          .order("dropped_at", { ascending: false })
          .limit(300),
        supabase
          .from("sessions")
          .select("id, zone, character_name, mf, player_count"),
      ]);

      if (cancelled) return;

      const sessionMap = new Map<
        string,
        Pick<FarmingSession, "zone" | "character_name" | "mf" | "player_count">
      >();
      for (const s of sessionRows || []) {
        sessionMap.set(s.id, s);
      }

      const combined: DropWithSession[] = ((dropRows || []) as ItemDrop[]).map(
        (d) => ({
          ...d,
          session: sessionMap.get(d.session_id),
        })
      );

      setDrops(combined);
      setLoading(false);

      const paths = combined
        .map((d) => d.image_path)
        .filter((p): p is string => Boolean(p));

      if (paths.length > 0) {
        const next: Record<string, string> = {};
        await Promise.all(
          paths.map(async (path) => {
            const { data } = await supabase.storage
              .from("drop-screenshots")
              .createSignedUrl(path, 3600);
            if (data?.signedUrl) next[path] = data.signedUrl;
          })
        );
        if (!cancelled) setSignedUrls(next);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [configured]);

  async function handleDelete(drop: DropWithSession) {
    const supabase = createClient();
    if (drop.image_path) {
      await supabase.storage.from("drop-screenshots").remove([drop.image_path]);
    }
    await supabase.from("drops").delete().eq("id", drop.id);
    setDrops((prev) => prev.filter((d) => d.id !== drop.id));
  }

  const filtered = drops.filter((d) => {
    if (hrOnly && !d.is_high_rune) return false;
    if (categoryFilter !== "all" && d.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matchName = d.item_name.toLowerCase().includes(q);
      const matchNote = d.note.toLowerCase().includes(q);
      const matchZone = d.session?.zone.toLowerCase().includes(q) ?? false;
      if (!matchName && !matchNote && !matchZone) return false;
    }
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#F3F2EF]">Drop Log</h1>
          <p className="mt-1 text-sm text-[#8E8E9E]">
            Searchable archive of every notable drop and screenshot.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6F80]" />
            <input
              type="text"
              placeholder="Search item, note, or zone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[#2A2A35] bg-[#14141A] py-2 pl-9 pr-3 text-sm text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as DropCategory | "all")
            }
            className="rounded-xl border border-[#2A2A35] bg-[#14141A] px-3 py-2 text-sm text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {(Object.keys(CATEGORY_META) as DropCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_META[cat].label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setHrOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition cursor-pointer ${
              hrOnly
                ? "border-[#FFA500]/60 bg-[#FFA500]/15 text-[#FFA500]"
                : "border-[#2A2A35] bg-[#14141A] text-[#A1A1B3]"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            High Runes
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-8 text-center text-sm text-[#8E8E9E]">
            No drops match your filters.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((d) => {
              const meta = CATEGORY_META[d.category];
              const thumb = d.image_path ? signedUrls[d.image_path] : null;
              return (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#2A2A35] bg-[#14141A] p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-semibold text-sm"
                        style={{ color: meta.color }}
                      >
                        {d.item_name}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                        style={{
                          color: meta.color,
                          backgroundColor: meta.bg,
                        }}
                      >
                        {meta.shortLabel}
                      </span>
                      {d.is_ethereal && (
                        <span className="rounded bg-[#8AB4F8]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#8AB4F8]">
                          Eth
                        </span>
                      )}
                      <span className="text-[11px] tabular-nums text-[#8E8E9E]">
                        Run #{d.run_number}
                      </span>
                    </div>

                    {d.note && (
                      <p className="mt-1 text-xs text-[#C4C4D4]">{d.note}</p>
                    )}

                    <div className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-[#6F6F80]">
                      {d.session && (
                        <span>
                          {d.session.zone} • {d.session.character_name} (
                          {d.session.mf}% MF, P{d.session.player_count})
                        </span>
                      )}
                      <span>• {formatDateTime(d.dropped_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {thumb && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({ src: thumb, title: d.item_name })
                        }
                        className="h-12 w-12 overflow-hidden rounded-xl border border-[#2A2A35] bg-black cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={thumb}
                          alt={d.item_name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(d)}
                      aria-label="Delete drop"
                      className="rounded-lg p-1.5 text-[#6F6F80] hover:bg-[#1C1C24] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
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
