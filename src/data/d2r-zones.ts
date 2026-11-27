import type { D2Class } from "@/lib/types";

export const D2_CLASSES: { name: D2Class; color: string; popularBuilds: string[] }[] = [
  {
    name: "Sorceress",
    color: "#60A5FA",
    popularBuilds: ["Blizzard", "Nova", "Lightning", "Fireball / Meteor", "Frozen Orb / Hydra", "Enchant"],
  },
  {
    name: "Paladin",
    color: "#FACC15",
    popularBuilds: ["Blessed Hammer", "Fist of the Heavens", "Smiter", "Zealot", "Auradin / Tesladin"],
  },
  {
    name: "Amazon",
    color: "#34D399",
    popularBuilds: ["Lightning Fury (Javazon)", "Multishot / Strafe (Bowazon)", "Plague / Poison"],
  },
  {
    name: "Barbarian",
    color: "#F87171",
    popularBuilds: ["Berserk (Pit/Trav)", "Whirlwind", "Find Item / Goldfind", "Frenzy", "Throw Barb"],
  },
  {
    name: "Necromancer",
    color: "#A78BFA",
    popularBuilds: ["Summoner / Fishymancer", "Poison Nova", "Bone Spear"],
  },
  {
    name: "Assassin",
    color: "#F472B6",
    popularBuilds: ["Mosaic Martial Arts", "Lightning Trapsin", "Fire Trapsin", "Riftsin"],
  },
  {
    name: "Druid",
    color: "#FB923C",
    popularBuilds: ["Tornado / Hurricane (Windy)", "Fury Wolf", "Fire Druid", "Summoner"],
  },
  {
    name: "Warlock",
    color: "#C084FC",
    popularBuilds: ["Demonology", "Eldritch", "Chaos"],
  },
];

export interface ZonePreset {
  name: string;
  act: string;
}

export const D2R_ZONES: ZonePreset[] = [
  { name: "Andariel", act: "Act I" },
  { name: "The Pit", act: "Act I" },
  { name: "Countess", act: "Act I" },
  { name: "Secret Cow Level", act: "Act I" },
  { name: "Ancient Tunnels", act: "Act II" },
  { name: "Arcane Sanctuary / Summoner", act: "Act II" },
  { name: "Tal Rasha's Tombs", act: "Act II" },
  { name: "Travincal", act: "Act III" },
  { name: "Mephisto", act: "Act III" },
  { name: "Lower Kurast", act: "Act III" },
  { name: "Chaos Sanctuary / Diablo", act: "Act IV" },
  { name: "River of Flame", act: "Act IV" },
  { name: "Eldritch & Shenk", act: "Act V" },
  { name: "Pindleskin", act: "Act V" },
  { name: "Nihlathak", act: "Act V" },
  { name: "Worldstone Keep / Baal", act: "Act V" },
  { name: "Uber Tristram", act: "Endgame" },
  { name: "Terror Zone", act: "TZ" },
];
