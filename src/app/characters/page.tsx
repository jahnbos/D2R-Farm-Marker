"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Edit2, Check, X, Loader2, Skull } from "lucide-react";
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
  const [isHardcore, setIsHardcore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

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
    setFormError(null);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("characters")
      .insert({
        user_id: userId,
        name: name.trim(),
        d2_class: d2Class,
        build: build.trim(),
        mf: Math.max(0, Number(mf) || 0),
        is_hardcore: isHardcore,
      })
      .select()
      .single();

    if (error) {
      setFormError(error.message);
    } else if (data) {
      setCharacters((prev) => [data as Character, ...prev]);
      setName("");
      setD2Class("");
      setBuild("");
      setMf("");
      setIsHardcore(false);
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
          <h1 className="text-4xl font-semibold tracking-tight text-white">
            Characters
          </h1>
        </div>

        {/* Create Character Form */}
        <form
          onSubmit={handleCreate}
          className="border border-[#262626] bg-[#0B0B0B] p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#C7B377]">
              Add Character
            </div>
            <button
              type="button"
              onClick={() => setIsHardcore((v) => !v)}
              className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider cursor-pointer ${
                isHardcore
                  ? "border-red-500/70 bg-red-500/15 text-red-400"
                  : "border-[#262626] bg-[#141414] text-[#71717A] hover:text-[#A1A1AA]"
              }`}
            >
              <Skull className="h-3.5 w-3.5" />
              {isHardcore ? "Hardcore" : "Softcore"}
            </button>
          </div>
          {formError && (
            <div className="border border-red-500/40 bg-red-500/10 p-2.5 font-mono text-xs text-red-300">
              {formError}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-[#262626] bg-[#141414] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
            />
            <select
              required
              value={d2Class}
              onChange={(e) => setD2Class(e.target.value as D2Class)}
              className={`border border-[#262626] bg-[#141414] px-3 py-2 text-sm focus:border-[#C7B377] focus:outline-none ${
                d2Class ? "text-[#F3F2EF]" : "text-[#71717A]"
              }`}
            >
              <option value="" disabled>
                Select Class
              </option>
              {D2_CLASSES.map((c) => (
                <option
                  key={c.name}
                  value={c.name}
                  className="bg-[#141414] text-[#F3F2EF]"
                >
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Build"
              value={build}
              onChange={(e) => setBuild(e.target.value)}
              className="border border-[#262626] bg-[#141414] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={0}
                max={2000}
                placeholder="MF(%)"
                value={mf}
                onChange={(e) => setMf(e.target.value)}
                className="w-full border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-sm tabular-nums text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
              />
              <button
                type="submit"
                disabled={saving || !configured}
                className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-[#C7B377] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-black hover:bg-[#d5c38b] disabled:opacity-50 cursor-pointer"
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
          <div className="border border-[#262626] bg-[#0B0B0B] p-8 text-center font-mono text-xs uppercase tracking-wider text-[#A1A1AA]">
            No characters added yet. Create your first hero above.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {characters.map((c) => {
              const isEditing = editingId === c.id;
              return (
                <div
                  key={c.id}
                  className="border border-[#262626] bg-[#0B0B0B] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-semibold text-white">
                          {c.name}
                        </span>
                        {c.is_hardcore && (
                          <span className="border border-red-500/50 bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-red-400">
                            HC
                          </span>
                        )}
                      </div>
                      <div
                        className="font-mono text-xs font-medium uppercase tracking-wider"
                        style={{ color: classColor(c.d2_class) }}
                      >
                        {c.d2_class}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="border border-[#262626] bg-black px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-[#C7B377]">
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
                            className="p-1.5 text-[#A1A1AA] hover:bg-[#141414] hover:text-white cursor-pointer"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            className="p-1.5 text-[#A1A1AA] hover:bg-[#141414] hover:text-red-400 cursor-pointer"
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
                        className="flex-1 border border-[#262626] bg-[#141414] px-2.5 py-1.5 text-xs text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
                      />
                      <input
                        type="number"
                        value={editMf}
                        onChange={(e) => setEditMf(Number(e.target.value) || 0)}
                        className="w-20 border border-[#262626] bg-[#141414] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(c.id)}
                        className="rounded-[6px] bg-[#C7B377] p-1.5 text-black cursor-pointer"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="border border-[#262626] bg-[#141414] p-1.5 text-[#A1A1AA] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="font-mono text-xs text-[#A1A1AA]">
                      BUILD:{" "}
                      <span className="font-sans text-[#E4E4E7]">
                        {c.build || "—"}
                      </span>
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
