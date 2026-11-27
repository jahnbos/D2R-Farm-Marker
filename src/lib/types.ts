export type DropCategory =
  | "rune"
  | "unique"
  | "set"
  | "rare"
  | "magic"
  | "base"
  | "charm"
  | "jewel"
  | "key_essence"
  | "other";

export type D2Class =
  | "Amazon"
  | "Assassin"
  | "Barbarian"
  | "Druid"
  | "Necromancer"
  | "Paladin"
  | "Sorceress"
  | "Warlock";

export type Difficulty = "normal" | "nightmare" | "hell";

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; shortLabel: string; color: string; bg: string; border: string }
> = {
  normal: {
    label: "Normal",
    shortLabel: "NORM",
    color: "#A1A1AA",
    bg: "rgba(161, 161, 170, 0.12)",
    border: "rgba(161, 161, 170, 0.35)",
  },
  nightmare: {
    label: "Nightmare",
    shortLabel: "NM",
    color: "#60A5FA",
    bg: "rgba(96, 165, 250, 0.14)",
    border: "rgba(96, 165, 250, 0.45)",
  },
  hell: {
    label: "Hell",
    shortLabel: "HELL",
    color: "#F87171",
    bg: "rgba(248, 113, 113, 0.14)",
    border: "rgba(248, 113, 113, 0.45)",
  },
};

export interface Character {
  id: string;
  user_id: string;
  name: string;
  d2_class: D2Class;
  build: string;
  mf: number;
  is_hardcore: boolean;
  created_at: string;
  updated_at: string;
}

export interface FarmingSession {
  id: string;
  user_id: string;
  character_id: string | null;
  character_name: string;
  character_class: string;
  mf: number;
  is_hardcore: boolean;
  difficulty: Difficulty;
  zone: string;
  is_terror_zone: boolean;
  player_count: number;
  status: "active" | "completed";
  run_count: number;
  total_duration_ms: number;
  notes: string;
  started_at: string;
  ended_at: string | null;
  created_at: string;
}

export interface FarmingRun {
  id: string;
  user_id: string;
  session_id: string;
  run_number: number;
  duration_ms: number;
  completed_at: string;
}

export interface ItemDrop {
  id: string;
  user_id: string;
  session_id: string;
  run_number: number;
  item_name: string;
  category: DropCategory;
  is_ethereal: boolean;
  is_high_rune: boolean;
  note: string;
  image_path: string | null;
  dropped_at: string;
}

export interface D2RItem {
  name: string;
  category: DropCategory;
  aliases?: string[];
  subType?: string;
  runeNumber?: number;
  isHighRune?: boolean;
}

export const CATEGORY_META: Record<
  DropCategory,
  { label: string; shortLabel: string; color: string; bg: string; border: string }
> = {
  unique: {
    label: "Unique",
    shortLabel: "Unique",
    color: "#C7B377",
    bg: "rgba(199, 179, 119, 0.14)",
    border: "rgba(199, 179, 119, 0.45)",
  },
  set: {
    label: "Set",
    shortLabel: "Set",
    color: "#00C400",
    bg: "rgba(0, 196, 0, 0.14)",
    border: "rgba(0, 196, 0, 0.4)",
  },
  rune: {
    label: "Rune",
    shortLabel: "Rune",
    color: "#FFA500",
    bg: "rgba(255, 165, 0, 0.14)",
    border: "rgba(255, 165, 0, 0.45)",
  },
  rare: {
    label: "Rare",
    shortLabel: "Rare",
    color: "#FFFF64",
    bg: "rgba(255, 255, 100, 0.12)",
    border: "rgba(255, 255, 100, 0.4)",
  },
  magic: {
    label: "Magic",
    shortLabel: "Magic",
    color: "#6969FF",
    bg: "rgba(105, 105, 255, 0.15)",
    border: "rgba(105, 105, 255, 0.45)",
  },
  base: {
    label: "Socket / Base",
    shortLabel: "Base",
    color: "#A0A0A0",
    bg: "rgba(160, 160, 160, 0.14)",
    border: "rgba(160, 160, 160, 0.35)",
  },
  charm: {
    label: "Charm",
    shortLabel: "Charm",
    color: "#8AB4F8",
    bg: "rgba(138, 180, 248, 0.14)",
    border: "rgba(138, 180, 248, 0.4)",
  },
  jewel: {
    label: "Jewel",
    shortLabel: "Jewel",
    color: "#E879F9",
    bg: "rgba(232, 121, 249, 0.14)",
    border: "rgba(232, 121, 249, 0.4)",
  },
  key_essence: {
    label: "Key / Essence",
    shortLabel: "Key/Ess",
    color: "#F472B6",
    bg: "rgba(244, 114, 182, 0.14)",
    border: "rgba(244, 114, 182, 0.4)",
  },
  other: {
    label: "Other",
    shortLabel: "Other",
    color: "#D4D4D8",
    bg: "rgba(212, 212, 216, 0.12)",
    border: "rgba(212, 212, 216, 0.3)",
  },
};
