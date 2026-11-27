"use client";

import { useEffect, useMemo, useState } from "react";
import { X, Search, Camera, Loader2 } from "lucide-react";
import {
  CATEGORY_META,
  type DropCategory,
  type D2RItem,
  type ItemDrop,
} from "@/lib/types";
import {
  HIGH_RUNE_NAMES,
  KEY_ESSENCE_ITEMS,
  QUICK_TAP_RUNES,
  searchD2RItems,
} from "@/data/d2r-items";
import { compressImageFile } from "@/lib/image-compress";
import { createClient } from "@/lib/supabase/client";

interface DropModalProps {
  sessionId: string;
  userId: string;
  defaultRunNumber: number;
  onClose: () => void;
  onDropSaved: (drop: ItemDrop) => void;
}

const CATEGORIES: DropCategory[] = [
  "unique",
  "rune",
  "set",
  "rare",
  "magic",
  "base",
  "charm",
  "jewel",
  "key_essence",
  "other",
];

export function DropModal({
  sessionId,
  userId,
  defaultRunNumber,
  onClose,
  onDropSaved,
}: DropModalProps) {
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState<DropCategory>("unique");
  const [runNumber, setRunNumber] = useState(Math.max(1, defaultRunNumber));
  const [isEthereal, setIsEthereal] = useState(false);
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const suggestions = useMemo(() => {
    if (!itemName.trim()) return [];
    return searchD2RItems(itemName, 20);
  }, [itemName]);

  function selectPreset(item: D2RItem) {
    setItemName(item.name);
    setCategory(item.category);
    setShowSuggestions(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = itemName.trim();
    if (!trimmed) {
      setError("Please enter or select an item name.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      let imagePath: string | null = null;

      if (file) {
        const compressed = await compressImageFile(file);
        const fileName = `${crypto.randomUUID()}.${compressed.ext}`;
        const storagePath = `${userId}/${sessionId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("drop-screenshots")
          .upload(storagePath, compressed.blob, {
            contentType: compressed.contentType,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Screenshot upload failed: ${uploadError.message}`);
        }
        imagePath = storagePath;
      }

      const isHighRune =
        category === "rune" &&
        HIGH_RUNE_NAMES.some((r) => r.toLowerCase() === trimmed.toLowerCase());

      const { data, error: insertError } = await supabase
        .from("drops")
        .insert({
          user_id: userId,
          session_id: sessionId,
          run_number: Math.max(1, runNumber),
          item_name: trimmed,
          category,
          is_ethereal: isEthereal,
          is_high_rune: isHighRune,
          note: note.trim(),
          image_path: imagePath,
        })
        .select()
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      onDropSaved(data as ItemDrop);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save drop.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto border border-[#262626] bg-[#0B0B0B] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-mono text-sm font-semibold uppercase tracking-wider text-[#C7B377]">
            Log Item Drop
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#A1A1AA] hover:bg-[#141414] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick-Tap High Runes & Keys */}
        <div className="mb-4 space-y-2">
          <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA]">
            Quick Tap Runes & Keys
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TAP_RUNES.map((rune) => (
              <button
                key={rune.name}
                type="button"
                onClick={() => selectPreset(rune)}
                className="border border-[#FFA500]/40 bg-[#FFA500]/10 px-2 py-1 font-mono text-xs font-medium uppercase text-[#FFA500] hover:bg-[#FFA500]/20 cursor-pointer"
              >
                {rune.name.replace(" Rune", "")}
              </button>
            ))}
            {KEY_ESSENCE_ITEMS.slice(0, 3).map((keyItem) => (
              <button
                key={keyItem.name}
                type="button"
                onClick={() => selectPreset(keyItem)}
                className="border border-[#F472B6]/40 bg-[#F472B6]/10 px-2 py-1 font-mono text-xs font-medium uppercase text-[#F472B6] hover:bg-[#F472B6]/20 cursor-pointer"
              >
                {keyItem.name.replace("Key of ", "Key: ")}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-3 border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Item Name + Autocomplete */}
          <div className="relative">
            <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Item Name
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                type="text"
                autoFocus
                value={itemName}
                onChange={(e) => {
                  setItemName(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Search e.g. Shako, Ber, Griffs, Monarch..."
                className="w-full border border-[#262626] bg-[#141414] py-2.5 pl-9 pr-3 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
              />
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 z-20 mt-1 max-h-52 overflow-y-auto border border-[#262626] bg-[#141414] shadow-xl">
                {suggestions.map((item) => {
                  const meta = CATEGORY_META[item.category];
                  return (
                    <button
                      key={`${item.category}-${item.name}`}
                      type="button"
                      onClick={() => selectPreset(item)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-[#1F1F1F] cursor-pointer"
                    >
                      <span style={{ color: meta.color }} className="font-medium">
                        {item.name}
                      </span>
                      <span className="font-mono text-[11px] uppercase text-[#A1A1AA]">
                        {meta.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Category Pills */}
          <div>
            <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    style={{
                      color: active ? meta.color : "#A1A1AA",
                      backgroundColor: active ? meta.bg : "#141414",
                      borderColor: active ? meta.border : "#262626",
                    }}
                    className="border px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-tight cursor-pointer"
                  >
                    {meta.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Run # & Ethereal */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
                Run #
              </label>
              <input
                type="number"
                min={1}
                value={runNumber}
                onChange={(e) => setRunNumber(Number(e.target.value) || 1)}
                className="w-full border border-[#262626] bg-[#141414] px-3 py-2 font-mono text-sm tabular-nums text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setIsEthereal((prev) => !prev)}
                className={`w-full border px-3 py-2 font-mono text-xs font-medium uppercase tracking-wider cursor-pointer ${
                  isEthereal
                    ? "border-[#8AB4F8]/60 bg-[#8AB4F8]/15 text-[#8AB4F8]"
                    : "border-[#262626] bg-[#141414] text-[#A1A1AA]"
                }`}
              >
                {isEthereal ? "✓ Ethereal" : "Ethereal?"}
              </button>
            </div>
          </div>

          {/* Note / Roll */}
          <div>
            <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Roll / Note (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. -19/+14, 4os, 141 def, 7mf/11cr"
              className="w-full border border-[#262626] bg-[#141414] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#71717A] focus:border-[#C7B377] focus:outline-none"
            />
          </div>

          {/* Screenshot Upload */}
          <div>
            <label className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
              Screenshot (optional)
            </label>
            <label className="flex items-center justify-center gap-2 border border-dashed border-[#262626] bg-[#141414]/60 px-4 py-3 font-mono text-xs text-[#A1A1AA] hover:border-[#C7B377]/60 hover:text-white cursor-pointer">
              <Camera className="h-4 w-4 text-[#C7B377]" />
              <span>{file ? file.name : "Upload or take item screenshot"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {previewUrl && (
              <div className="mt-2 overflow-hidden border border-[#262626] bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="max-h-40 w-full object-contain"
                />
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-[#262626] bg-[#141414] py-2.5 font-mono text-xs font-medium uppercase tracking-wider text-[#A1A1AA] hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#C7B377] py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-black hover:bg-[#d5c38b] disabled:opacity-50 cursor-pointer"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? "Saving..." : "Save Drop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
