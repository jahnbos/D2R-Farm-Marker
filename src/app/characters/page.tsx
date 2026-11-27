"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Edit2, Check, X, Loader2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { D2_CLASSES } from "@/data/d2r-zones";
import type { Character, D2Class } from "@/lib/types";

export default function CharactersPage() {
  const configured = isSupabaseConfigured();
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(configured);
  const [characters, setCharacters] = useState<Character[]>([]);

  // Create form
  const [name, setName] = useState("");
  const [d2Class, setD2Class] = useState<D2Class | "">("");
  const [build, setBuild] = useState("");
  const [mf, setMf] = useState("");
  const [saving, setSaving] = useState(false);

  // Inline edit MF/Build
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBuild, setEditBuild] = useState("");
  const [editMf, setEditMf] = useState(0);

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        setLoading(false);
        return;
      }
      setUserId(user.id);

      const { data } = await supabase
        .from("characters")
        .select("*")
        .order("created_at", { ascending: false });

      if (!cancelled) {
        setCharacters((data || []) as Character[]);
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [configured]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !name.trim() || !d2Class || saving) return;
    setSaving(true);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("characters")
      .insert({
        user_id: userId,
        name: name.trim(),
        d2_class: d2Class,
        build: build.trim(),
        mf: Math.max(0, Number(mf) || 0),
      })
      .select()
      .single();

    if (!error && data) {
      setCharacters((prev) => [data as Character, ...prev]);
      setName("");
      setD2Class("");
      setBuild("");
      setMf("");
    }
    setSaving(false);
  }

  async function handleSaveEdit(charId: string) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("characters")
      .update({
        build: editBuild.trim(),
        mf: Math.max(0, editMf),
        updated_at: new Date().toISOString(),
      })
      .eq("id", charId)
      .select()
      .single();

    if (!error && data) {
      setCharacters((prev) =>
        prev.map((c) => (c.id === charId ? (data as Character) : c))
      );
      setEditingId(null);
    }
  }

  async function handleDelete(charId: string) {
    const supabase = createClient();
    await supabase.from("characters").delete().eq("id", charId);
    setCharacters((prev) => prev.filter((c) => c.id !== charId));
  }

  const classColor = (cls: D2Class) =>
    D2_CLASSES.find((c) => c.name === cls)?.color ?? "#C7B377";

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#F3F2EF]">Characters</h1>
          <p className="mt-1 text-sm text-[#8E8E9E]">
            Manage your D2R characters, builds, and Magic Find %.
          </p>
        </div>

        {/* Create Character Form */}
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4 space-y-3"
        >
          <div className="text-xs font-semibold uppercase tracking-wider text-[#C7B377]">
            Add Character
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Name (e.g. BlizzSorc)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-[#2A2A35] bg-[#1C1C24] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
            />
            <select
              required
              value={d2Class}
              onChange={(e) => setD2Class(e.target.value as D2Class)}
              className={`rounded-xl border border-[#2A2A35] bg-[#1C1C24] px-3 py-2 text-sm focus:border-[#C7B377] focus:outline-none ${
                d2Class ? "text-[#F3F2EF]" : "text-[#6F6F80]"
              }`}
            >
              <option value="" disabled>
                Select Class
              </option>
              {D2_CLASSES.map((c) => (
                <option key={c.name} value={c.name} className="text-[#F3F2EF] bg-[#1C1C24]">
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder={`Build (e.g. ${
                D2_CLASSES.find((c) => c.name === d2Class)?.popularBuilds[0] ??
                "Blizzard"
              })`}
              value={build}
              onChange={(e) => setBuild(e.target.value)}
              className="rounded-xl border border-[#2A2A35] bg-[#1C1C24] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                max={2000}
                placeholder="Magic Find (%)"
                value={mf}
                onChange={(e) => setMf(e.target.value)}
                className="w-full rounded-xl border border-[#2A2A35] bg-[#1C1C24] px-3 py-2 text-sm tabular-nums text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving || !configured}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#C7B377] px-4 py-2 text-sm font-semibold text-[#0B0B0E] hover:bg-[#d5c38b] disabled:opacity-50 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>
        </form>

        {/* Character List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
          </div>
        ) : characters.length === 0 ? (
          <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-8 text-center text-sm text-[#8E8E9E]">
            No characters added yet. Create your first hero above.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {characters.map((c) => {
              const isEditing = editingId === c.id;
              return (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-base font-semibold text-[#F3F2EF]">
                        {c.name}
                      </div>
                      <div
                        className="text-xs font-medium"
                        style={{ color: classColor(c.d2_class) }}
                      >
                        {c.d2_class}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="rounded-lg bg-[#0B0B0E] px-2.5 py-1 text-xs font-semibold tabular-nums text-[#C7B377]">
                        {c.mf}% MF
                      </span>
                      {!isEditing && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(c.id);
                              setEditBuild(c.build);
                              setEditMf(c.mf);
                            }}
                            className="rounded-lg p-1.5 text-[#8E8E9E] hover:bg-[#1C1C24] hover:text-white cursor-pointer"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            className="rounded-lg p-1.5 text-[#8E8E9E] hover:bg-[#1C1C24] hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editBuild}
                        onChange={(e) => setEditBuild(e.target.value)}
                        placeholder="Build"
                        className="flex-1 rounded-lg border border-[#2A2A35] bg-[#1C1C24] px-2.5 py-1.5 text-xs text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
                      />
                      <input
                        type="number"
                        value={editMf}
                        onChange={(e) => setEditMf(Number(e.target.value) || 0)}
                        className="w-20 rounded-lg border border-[#2A2A35] bg-[#1C1C24] px-2.5 py-1.5 text-xs tabular-nums text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(c.id)}
                        className="rounded-lg bg-[#C7B377] p-1.5 text-[#0B0B0E] cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-[#2A2A35] p-1.5 text-[#8E8E9E] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-[#8E8E9E]">
                      Build: <span className="text-[#D4D4D8]">{c.build || "—"}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
