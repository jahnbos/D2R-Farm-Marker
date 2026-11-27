"use client";

import { useEffect, useState } from "react";
import { Search, Loader2, Trash2, Sparkles, Skull } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ImageLightbox } from "@/components/ImageLightbox";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  CATEGORY_META,
  DIFFICULTY_META,
  type DropCategory,
  type FarmingSession,
  type ItemDrop,
} from "@/lib/types";
import { formatDateTime } from "@/lib/format";

interface DropWithSession extends ItemDrop {
  session?: Pick<
    FarmingSession,
    "zone" | "character_name" | "mf" | "player_count" | "difficulty" | "is_hardcore"
  >;
}

export default function DropsPage() {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [drops, setDrops] = useState<DropWithSession[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<DropCategory | "all">("all");
  const [hrOnly, setHrOnly] = useState(false);
  const [hcOnly, setHcOnly] = useState(false);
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
          .select("id, zone, character_name, mf, player_count, difficulty, is_hardcore"),
      ]);

      if (cancelled) return;

      const sessionMap = new Map<
        string,
        Pick<
          FarmingSession,
          "zone" | "character_name" | "mf" | "player_count" | "difficulty" | "is_hardcore"
        >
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
    if (hcOnly && !d.session?.is_hardcore) return false;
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
          <h1 className="text-4xl font-semibold tracking-tight text-white">
            Drop Log
          </h1>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="text"
              placeholder="Search item, note, or zone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-[#262626] bg-[#0B0B0B] py-2 pl-9 pr-3 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as DropCategory | "all")
            }
            className="border border-[#262626] bg-[#0B0B0B] px-3 py-2 font-mono text-xs uppercase tracking-wider text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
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
            className={`inline-flex items-center gap-1.5 border px-3 py-2 font-mono text-xs font-medium uppercase tracking-wider cursor-pointer ${
              hrOnly
                ? "border-[#FFA500]/70 bg-[#FFA500]/15 text-[#FFA500]"
                : "border-[#262626] bg-[#0B0B0B] text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            High Runes
          </button>

          <button
            type="button"
            onClick={() => setHcOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 border px-3 py-2 font-mono text-xs font-medium uppercase tracking-wider cursor-pointer ${
              hcOnly
                ? "border-red-500/70 bg-red-500/15 text-red-400"
                : "border-[#262626] bg-[#0B0B0B] text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Skull className="h-3.5 w-3.5" />
            HC
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-[#262626] bg-[#0B0B0B] p-8 text-center font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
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
                  className="flex items-center justify-between gap-3 border border-[#262626] bg-[#0B0B0B] p-3.5"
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
                        className="px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-tight"
                        style={{
                          color: meta.color,
                          backgroundColor: meta.bg,
                        }}
                      >
                        {meta.shortLabel}
                      </span>
                      {d.is_ethereal && (
                        <span className="bg-[#8AB4F8]/15 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-[#8AB4F8]">
                          Eth
                        </span>
                      )}
                      <span className="font-mono text-[11px] tabular-nums text-[#A1A1AA]">
                        Run #{d.run_number}
                      </span>
                    </div>

                    {d.note && (
                      <p className="mt-1 text-xs text-[#D4D4D8]">{d.note}</p>
                    )}

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#71717A]">
                      {d.session && (
                        <>
                          <span>
                            {d.session.zone} [
                            {DIFFICULTY_META[d.session.difficulty || "hell"].shortLabel}
                            ] • {d.session.character_name} ({d.session.mf}% MF, P
                            {d.session.player_count})
                          </span>
                          {d.session.is_hardcore && (
                            <span className="border border-red-500/50 bg-red-500/15 px-1 py-0.2 text-[10px] font-semibold text-red-400">
                              HC
                            </span>
                          )}
                        </>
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
                        className="h-12 w-12 overflow-hidden border border-[#262626] bg-black cursor-pointer"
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
                      className="p-1.5 text-[#71717A] hover:bg-[#141414] hover:text-red-400 cursor-pointer"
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
