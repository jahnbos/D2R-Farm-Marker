"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Pause,
  Plus,
  RotateCcw,
  Gem,
  Square,
  Flame,
  Sun,
  Moon,
  Trash2,
  Image as ImageIcon,
  UserPlus,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  CATEGORY_META,
  type Character,
  type D2Class,
  type FarmingSession,
  type ItemDrop,
} from "@/lib/types";
import { D2_CLASSES, D2R_ZONES } from "@/data/d2r-zones";
import { formatDuration, formatRunTime } from "@/lib/format";
import { DropModal } from "@/components/DropModal";
import { ImageLightbox } from "@/components/ImageLightbox";

export function FarmWorkspace() {
  const configured = isSupabaseConfigured();
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(configured);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [activeSession, setActiveSession] = useState<FarmingSession | null>(null);
  const [sessionDrops, setSessionDrops] = useState<ItemDrop[]>([]);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  // Start Session Form State
  const [selectedCharId, setSelectedCharId] = useState<string>("");
  const [zone, setZone] = useState<string>("Chaos Sanctuary / Diablo");
  const [customZone, setCustomZone] = useState<string>("");
  const [isTerrorZone, setIsTerrorZone] = useState(false);
  const [playerCount, setPlayerCount] = useState<number>(1);
  const [startingSession, setStartingSession] = useState(false);

  // Quick-Create Character State
  const [showQuickChar, setShowQuickChar] = useState(false);
  const [newCharName, setNewCharName] = useState("");
  const [newCharClass, setNewCharClass] = useState<D2Class | "">("");
  const [newCharBuild, setNewCharBuild] = useState("");
  const [newCharMf, setNewCharMf] = useState("");

  // Timer State (timestamp-anchored)
  const [isPaused, setIsPaused] = useState(false);
  const [runElapsedMs, setRunElapsedMs] = useState(0);
  const [accumulatedRunMs, setAccumulatedRunMs] = useState(0);
  const [runStartEpoch, setRunStartEpoch] = useState<number | null>(null);
  const [baseSessionMs, setBaseSessionMs] = useState(0);

  // Wake Lock & Modals
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const [dropModalOpen, setDropModalOpen] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadSignedUrls = useCallback(async (drops: ItemDrop[]) => {
    const paths = drops
      .map((d) => d.image_path)
      .filter((p): p is string => Boolean(p));
    if (paths.length === 0) return;

    const supabase = createClient();
    const nextUrls: Record<string, string> = {};
    await Promise.all(
      paths.map(async (path) => {
        const { data } = await supabase.storage
          .from("drop-screenshots")
          .createSignedUrl(path, 3600);
        if (data?.signedUrl) {
          nextUrls[path] = data.signedUrl;
        }
      })
    );
    setSignedUrls((prev) => ({ ...prev, ...nextUrls }));
  }, []);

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

      const [{ data: chars }, { data: sessions }] = await Promise.all([
        supabase
          .from("characters")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("sessions")
          .select("*")
          .eq("status", "active")
          .order("started_at", { ascending: false })
          .limit(1),
      ]);

      if (cancelled) return;

      const charList = (chars || []) as Character[];
      setCharacters(charList);
      if (charList.length > 0) {
        setSelectedCharId(charList[0].id);
      }

      const current = (sessions?.[0] as FarmingSession | undefined) || null;
      if (current) {
        setActiveSession(current);
        setBaseSessionMs(Number(current.total_duration_ms) || 0);
        setRunStartEpoch(Date.now());
        setAccumulatedRunMs(0);
        setRunElapsedMs(0);
        setIsPaused(false);

        const { data: drops } = await supabase
          .from("drops")
          .select("*")
          .eq("session_id", current.id)
          .order("dropped_at", { ascending: false });

        if (!cancelled) {
          const dropList = (drops || []) as ItemDrop[];
          setSessionDrops(dropList);
          await loadSignedUrls(dropList);
        }
      }

      if (!cancelled) setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [configured, loadSignedUrls]);

  // Live ticker anchored to epoch timestamp
  useEffect(() => {
    if (!activeSession || isPaused || runStartEpoch === null) return;
    const id = window.setInterval(() => {
      setRunElapsedMs(accumulatedRunMs + (Date.now() - runStartEpoch));
    }, 200);
    return () => window.clearInterval(id);
  }, [activeSession, isPaused, runStartEpoch, accumulatedRunMs]);

  // Screen Wake Lock management
  const toggleWakeLock = useCallback(async () => {
    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) {
      return;
    }
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        setWakeLockActive(false);
      } else {
        const sentinel = await navigator.wakeLock.request("screen");
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener("release", () => {
          wakeLockRef.current = null;
          setWakeLockActive(false);
        });
      }
    } catch {
      setWakeLockActive(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, []);

  const handleCompleteRun = useCallback(async () => {
    if (!activeSession || !userId || busyAction) return;
    setBusyAction(true);

    const now = Date.now();
    const currentRunDuration = isPaused
      ? accumulatedRunMs
      : accumulatedRunMs + (runStartEpoch ? now - runStartEpoch : 0);
    const nextRunNumber = activeSession.run_count + 1;
    const nextTotalMs = baseSessionMs + currentRunDuration;

    // Optimistic update
    setActiveSession({
      ...activeSession,
      run_count: nextRunNumber,
      total_duration_ms: nextTotalMs,
    });
    setBaseSessionMs(nextTotalMs);
    setAccumulatedRunMs(0);
    setRunElapsedMs(0);
    setRunStartEpoch(isPaused ? null : now);

    const supabase = createClient();
    await Promise.all([
      supabase.from("runs").insert({
        user_id: userId,
        session_id: activeSession.id,
        run_number: nextRunNumber,
        duration_ms: Math.max(0, Math.round(currentRunDuration)),
      }),
      supabase
        .from("sessions")
        .update({
          run_count: nextRunNumber,
          total_duration_ms: Math.max(0, Math.round(nextTotalMs)),
        })
        .eq("id", activeSession.id),
    ]);

    setBusyAction(false);
  }, [activeSession, userId, busyAction, isPaused, accumulatedRunMs, runStartEpoch, baseSessionMs]);

  // Spacebar shortcut for +1 Run on desktop
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!activeSession || dropModalOpen || confirmEndOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        handleCompleteRun();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSession, dropModalOpen, confirmEndOpen, handleCompleteRun]);

  async function handleQuickCreateCharacter(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || !newCharName.trim() || !newCharClass) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("characters")
      .insert({
        user_id: userId,
        name: newCharName.trim(),
        d2_class: newCharClass,
        build: newCharBuild.trim(),
        mf: Math.max(0, Number(newCharMf) || 0),
      })
      .select()
      .single();

    if (!error && data) {
      const created = data as Character;
      setCharacters((prev) => [created, ...prev]);
      setSelectedCharId(created.id);
      setShowQuickChar(false);
      setNewCharName("");
      setNewCharClass("");
      setNewCharBuild("");
      setNewCharMf("");
    }
  }

  async function handleStartSession(e: React.FormEvent) {
    e.preventDefault();
    if (!userId || startingSession) return;

    const finalZone = zone === "__custom__" ? customZone.trim() : zone;
    if (!finalZone) return;

    const char = characters.find((c) => c.id === selectedCharId);
    setStartingSession(true);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("sessions")
      .insert({
        user_id: userId,
        character_id: char?.id ?? null,
        character_name: char?.name ?? "Unnamed Hero",
        character_class: char?.d2_class ?? "Sorceress",
        mf: char?.mf ?? 0,
        zone: finalZone,
        is_terror_zone: isTerrorZone,
        player_count: playerCount,
        status: "active",
        run_count: 0,
        total_duration_ms: 0,
      })
      .select()
      .single();

    if (!error && data) {
      setActiveSession(data as FarmingSession);
      setSessionDrops([]);
      setBaseSessionMs(0);
      setAccumulatedRunMs(0);
      setRunElapsedMs(0);
      setRunStartEpoch(Date.now());
      setIsPaused(false);
    }
    setStartingSession(false);
  }

  function handleTogglePause() {
    if (!activeSession) return;
    if (isPaused) {
      setRunStartEpoch(Date.now());
      setIsPaused(false);
    } else {
      const elapsed =
        accumulatedRunMs + (runStartEpoch ? Date.now() - runStartEpoch : 0);
      setAccumulatedRunMs(elapsed);
      setRunElapsedMs(elapsed);
      setRunStartEpoch(null);
      setIsPaused(true);
    }
  }

  async function handleUndoRun() {
    if (!activeSession || activeSession.run_count <= 0 || busyAction) return;
    setBusyAction(true);

    const prevRunNum = activeSession.run_count;
    const supabase = createClient();

    const { data: lastRun } = await supabase
      .from("runs")
      .select("id, duration_ms")
      .eq("session_id", activeSession.id)
      .eq("run_number", prevRunNum)
      .order("completed_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const subtractedMs = lastRun ? Number(lastRun.duration_ms) : 0;
    const nextRunCount = Math.max(0, prevRunNum - 1);
    const nextTotalMs = Math.max(0, baseSessionMs - subtractedMs);

    if (lastRun) {
      await supabase.from("runs").delete().eq("id", lastRun.id);
    }

    await supabase
      .from("sessions")
      .update({
        run_count: nextRunCount,
        total_duration_ms: nextTotalMs,
      })
      .eq("id", activeSession.id);

    setActiveSession({
      ...activeSession,
      run_count: nextRunCount,
      total_duration_ms: nextTotalMs,
    });
    setBaseSessionMs(nextTotalMs);
    setBusyAction(false);
  }

  async function handleEndSession() {
    if (!activeSession) return;
    setBusyAction(true);

    const finalTotalMs = baseSessionMs + runElapsedMs;
    const supabase = createClient();
    await supabase
      .from("sessions")
      .update({
        status: "completed",
        total_duration_ms: Math.max(0, Math.round(finalTotalMs)),
        ended_at: new Date().toISOString(),
      })
      .eq("id", activeSession.id);

    if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
    }

    setActiveSession(null);
    setSessionDrops([]);
    setConfirmEndOpen(false);
    setBusyAction(false);
  }

  async function handleDeleteDrop(drop: ItemDrop) {
    const supabase = createClient();
    if (drop.image_path) {
      await supabase.storage.from("drop-screenshots").remove([drop.image_path]);
    }
    await supabase.from("drops").delete().eq("id", drop.id);
    setSessionDrops((prev) => prev.filter((d) => d.id !== drop.id));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[#8E8E9E]">
        <Loader2 className="h-6 w-6 animate-spin text-[#C7B377]" />
      </div>
    );
  }

  // ==================== START SESSION VIEW ====================
  if (!activeSession) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#F3F2EF]">
            Start Farming Session
          </h1>
          <p className="mt-1 text-sm text-[#8E8E9E]">
            Pick your character, zone, and player count to begin tracking runs.
          </p>
        </div>

        <form
          onSubmit={handleStartSession}
          className="space-y-5 rounded-2xl border border-[#2A2A35] bg-[#14141A] p-5"
        >
          {/* Character Selection */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium uppercase tracking-wider text-[#A1A1B3]">
                Character
              </label>
              <button
                type="button"
                onClick={() => setShowQuickChar((v) => !v)}
                className="flex items-center gap-1 text-xs font-medium text-[#C7B377] hover:underline cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {showQuickChar ? "Close" : "Quick Create"}
              </button>
            </div>

            {characters.length > 0 ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {characters.map((char) => {
                  const selected = selectedCharId === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => setSelectedCharId(char.id)}
                      className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer ${
                        selected
                          ? "border-[#C7B377] bg-[#C7B377]/10"
                          : "border-[#2A2A35] bg-[#1C1C24] hover:border-[#3d3d4d]"
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#F3F2EF]">
                          {char.name}
                        </div>
                        <div className="text-xs text-[#8E8E9E]">
                          {char.d2_class}
                          {char.build ? ` • ${char.build}` : ""}
                        </div>
                      </div>
                      <span className="rounded-md bg-[#0B0B0E] px-2 py-0.5 text-xs font-medium tabular-nums text-[#C7B377]">
                        {char.mf}% MF
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#2A2A35] bg-[#1C1C24]/50 p-4 text-center text-xs text-[#8E8E9E]">
                No characters yet. Use{" "}
                <button
                  type="button"
                  onClick={() => setShowQuickChar(true)}
                  className="text-[#C7B377] underline cursor-pointer"
                >
                  Quick Create
                </button>{" "}
                above or visit{" "}
                <Link href="/characters" className="text-[#C7B377] underline">
                  Chars
                </Link>
                .
              </div>
            )}
          </div>

          {/* Inline Quick Create Character */}
          {showQuickChar && (
            <div className="space-y-3 rounded-xl border border-[#C7B377]/30 bg-[#1C1C24] p-4">
              <div className="text-xs font-semibold text-[#C7B377]">
                New Character
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Character Name"
                  value={newCharName}
                  onChange={(e) => setNewCharName(e.target.value)}
                  className="rounded-lg border border-[#2A2A35] bg-[#14141A] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
                />
                <select
                  value={newCharClass}
                  onChange={(e) => setNewCharClass(e.target.value as D2Class)}
                  className={`rounded-lg border border-[#2A2A35] bg-[#14141A] px-3 py-2 text-sm focus:border-[#C7B377] focus:outline-none ${
                    newCharClass ? "text-[#F3F2EF]" : "text-[#6F6F80]"
                  }`}
                >
                  <option value="" disabled>
                    Select Class
                  </option>
                  {D2_CLASSES.map((c) => (
                    <option key={c.name} value={c.name} className="text-[#F3F2EF] bg-[#14141A]">
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder={`Build (e.g. ${
                    D2_CLASSES.find((c) => c.name === newCharClass)
                      ?.popularBuilds[0] ?? "Blizzard"
                  })`}
                  value={newCharBuild}
                  onChange={(e) => setNewCharBuild(e.target.value)}
                  className="rounded-lg border border-[#2A2A35] bg-[#14141A] px-3 py-2 text-sm text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
                />
                <input
                  type="number"
                  min={0}
                  max={2000}
                  placeholder="Magic Find (%)"
                  value={newCharMf}
                  onChange={(e) => setNewCharMf(e.target.value)}
                  className="rounded-lg border border-[#2A2A35] bg-[#14141A] px-3 py-2 text-sm tabular-nums text-[#F3F2EF] placeholder-[#6F6F80] focus:border-[#C7B377] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleQuickCreateCharacter}
                className="rounded-lg bg-[#C7B377] px-4 py-1.5 text-xs font-semibold text-[#0B0B0E] cursor-pointer"
              >
                Save Character
              </button>
            </div>
          )}

          {/* Zone Selection */}
          <div>
            <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-[#A1A1B3]">
              Farming Zone
            </label>
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full rounded-xl border border-[#2A2A35] bg-[#1C1C24] px-3 py-2.5 text-sm text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
            >
              {D2R_ZONES.map((z) => (
                <option key={z.name} value={z.name}>
                  [{z.act}] {z.name}
                </option>
              ))}
              <option value="__custom__">Custom Zone...</option>
            </select>

            {zone === "__custom__" && (
              <input
                type="text"
                required
                placeholder="Enter custom zone name..."
                value={customZone}
                onChange={(e) => setCustomZone(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#2A2A35] bg-[#1C1C24] px-3 py-2.5 text-sm text-[#F3F2EF] focus:border-[#C7B377] focus:outline-none"
              />
            )}
          </div>

          {/* Terror Zone & Player Count */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-[#A1A1B3]">
                Terror Zone
              </label>
              <button
                type="button"
                onClick={() => setIsTerrorZone((v) => !v)}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-medium transition cursor-pointer ${
                  isTerrorZone
                    ? "border-purple-500/60 bg-purple-500/15 text-purple-300"
                    : "border-[#2A2A35] bg-[#1C1C24] text-[#A1A1B3]"
                }`}
              >
                <Flame className="h-4 w-4" />
                {isTerrorZone ? "Terrorized (Active)" : "Standard Zone"}
              </button>
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium uppercase tracking-wider text-[#A1A1B3]">
                Player Count
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 3, 5, 7, 2, 4, 6, 8].slice(0, 8).sort((a, b) => a - b).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlayerCount(p)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold tabular-nums transition cursor-pointer ${
                      playerCount === p
                        ? "border-[#C7B377] bg-[#C7B377]/15 text-[#C7B377]"
                        : "border-[#2A2A35] bg-[#1C1C24] text-[#8E8E9E] hover:text-[#F3F2EF]"
                    }`}
                  >
                    P{p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={startingSession || !configured}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C7B377] py-3.5 text-base font-semibold text-[#0B0B0E] transition hover:bg-[#d5c38b] disabled:opacity-50 cursor-pointer"
          >
            <Play className="h-5 w-5 fill-current" />
            {startingSession ? "Starting..." : "Start Farming"}
          </button>
        </form>
      </div>
    );
  }

  // ==================== ACTIVE SESSION VIEW ====================
  const liveTotalMs = baseSessionMs + runElapsedMs;
  const avgRunMs =
    activeSession.run_count > 0 ? baseSessionMs / activeSession.run_count : 0;

  return (
    <div className="space-y-5">
      {/* Session Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-semibold text-[#F3F2EF]">
              {activeSession.zone}
            </h1>
            {activeSession.is_terror_zone && (
              <span className="rounded-md border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-[11px] font-semibold text-purple-300">
                TZ
              </span>
            )}
            <span className="rounded-md border border-[#C7B377]/40 bg-[#C7B377]/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#C7B377]">
              P{activeSession.player_count}
            </span>
          </div>
          <div className="mt-1 text-xs text-[#8E8E9E]">
            {activeSession.character_name} ({activeSession.character_class}) •{" "}
            <span className="text-[#C7B377] tabular-nums">
              {activeSession.mf}% MF
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleWakeLock}
          title="Keep mobile screen awake"
          className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
            wakeLockActive
              ? "border-[#C7B377]/50 bg-[#C7B377]/15 text-[#C7B377]"
              : "border-[#2A2A35] bg-[#1C1C24] text-[#8E8E9E] hover:text-[#F3F2EF]"
          }`}
        >
          {wakeLockActive ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
          {wakeLockActive ? "Screen Awake" : "Wake Lock"}
        </button>
      </div>

      {/* Live Counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#8E8E9E]">
            Runs
          </div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-[#C7B377]">
            {activeSession.run_count}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#8E8E9E]">
            Current Run
          </div>
          <div className="mt-1 text-3xl font-bold tabular-nums text-[#F3F2EF]">
            {formatDuration(runElapsedMs)}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#8E8E9E]">
            Avg / Run
          </div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-[#F3F2EF]">
            {avgRunMs > 0 ? formatRunTime(avgRunMs) : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#8E8E9E]">
            Session Time
          </div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-[#F3F2EF]">
            {formatDuration(liveTotalMs)}
          </div>
        </div>
      </div>

      {/* Primary Thumb-Friendly +1 Run Button */}
      <div className="space-y-3">
        <button
          type="button"
          onClick={handleCompleteRun}
          disabled={busyAction}
          className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#C7B377] py-6 text-xl font-bold text-[#0B0B0E] shadow-lg transition active:scale-[0.99] hover:bg-[#d5c38b] disabled:opacity-60 cursor-pointer"
        >
          <Plus className="h-7 w-7 stroke-[2.5]" />
          +1 Run
        </button>
        <p className="hidden text-center text-[11px] text-[#6F6F80] sm:block">
          Tip: Press <kbd className="rounded bg-[#1C1C24] px-1.5 py-0.5 text-[#A1A1B3]">Space</kbd> to log next run
        </p>

        {/* Secondary Controls */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setDropModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#FFA500]/45 bg-[#FFA500]/15 py-3 text-sm font-semibold text-[#FFA500] hover:bg-[#FFA500]/25 cursor-pointer"
          >
            <Gem className="h-4 w-4" />
            Log Drop
          </button>

          <button
            type="button"
            onClick={handleTogglePause}
            className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-medium cursor-pointer ${
              isPaused
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-[#2A2A35] bg-[#14141A] text-[#A1A1B3] hover:text-white"
            }`}
          >
            {isPaused ? (
              <>
                <Play className="h-4 w-4" />
                Resume
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" />
                Pause
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleUndoRun}
            disabled={activeSession.run_count <= 0 || busyAction}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#2A2A35] bg-[#14141A] py-3 text-sm font-medium text-[#A1A1B3] hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Undo -1
          </button>

          <button
            type="button"
            onClick={() => setConfirmEndOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 py-3 text-sm font-medium text-red-300 hover:bg-red-500/20 cursor-pointer"
          >
            <Square className="h-4 w-4" />
            End Session
          </button>
        </div>
      </div>

      {/* Session Drops List */}
      <div className="rounded-2xl border border-[#2A2A35] bg-[#14141A] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#F3F2EF]">
            Session Drops ({sessionDrops.length})
          </h2>
        </div>

        {sessionDrops.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#6F6F80]">
            No drops logged in this session yet. Tap &ldquo;Log Drop&rdquo; when something good falls!
          </p>
        ) : (
          <div className="space-y-2">
            {sessionDrops.map((drop) => {
              const meta = CATEGORY_META[drop.category];
              const thumbUrl = drop.image_path ? signedUrls[drop.image_path] : null;
              return (
                <div
                  key={drop.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#2A2A35] bg-[#1C1C24] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="font-semibold text-sm"
                        style={{ color: meta.color }}
                      >
                        {drop.item_name}
                      </span>
                      {drop.is_ethereal && (
                        <span className="rounded bg-[#8AB4F8]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#8AB4F8]">
                          Eth
                        </span>
                      )}
                      <span className="rounded bg-[#0B0B0E] px-1.5 py-0.5 text-[11px] tabular-nums text-[#8E8E9E]">
                        Run #{drop.run_number}
                      </span>
                    </div>
                    {drop.note && (
                      <p className="mt-1 text-xs text-[#A1A1B3]">{drop.note}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {thumbUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({ src: thumbUrl, title: drop.item_name })
                        }
                        className="h-10 w-10 overflow-hidden rounded-lg border border-[#2A2A35] bg-black cursor-pointer"
                        title="View screenshot"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={thumbUrl}
                          alt={drop.item_name}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )}
                    {drop.image_path && !thumbUrl && (
                      <ImageIcon className="h-4 w-4 text-[#6F6F80]" />
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteDrop(drop)}
                      aria-label="Delete drop"
                      className="rounded-lg p-1.5 text-[#6F6F80] hover:bg-[#262632] hover:text-red-400 cursor-pointer"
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

      {/* Drop Modal */}
      {userId && dropModalOpen && (
        <DropModal
          sessionId={activeSession.id}
          userId={userId}
          defaultRunNumber={Math.max(1, activeSession.run_count)}
          onClose={() => setDropModalOpen(false)}
          onDropSaved={async (newDrop) => {
            setSessionDrops((prev) => [newDrop, ...prev]);
            await loadSignedUrls([newDrop]);
          }}
        />
      )}

      {/* End Session Confirmation */}
      {confirmEndOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setConfirmEndOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#2A2A35] bg-[#14141A] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-[#F3F2EF]">
              End Farming Session?
            </h3>
            <p className="mt-2 text-xs text-[#8E8E9E]">
              You logged{" "}
              <span className="font-semibold text-[#C7B377]">
                {activeSession.run_count} runs
              </span>{" "}
              and{" "}
              <span className="font-semibold text-[#FFA500]">
                {sessionDrops.length} drops
              </span>{" "}
              in {activeSession.zone}.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmEndOpen(false)}
                className="flex-1 rounded-xl border border-[#2A2A35] bg-[#1C1C24] py-2 text-sm text-[#A1A1B3] cursor-pointer"
              >
                Keep Farming
              </button>
              <button
                type="button"
                onClick={handleEndSession}
                disabled={busyAction}
                className="flex-1 rounded-xl bg-red-500/80 py-2 text-sm font-semibold text-white hover:bg-red-500 cursor-pointer"
              >
                End Session
              </button>
            </div>
          </div>
        </div>
      )}

      <ImageLightbox
        src={lightbox?.src ?? null}
        title={lightbox?.title}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
