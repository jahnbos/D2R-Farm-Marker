import type { D2RItem } from "@/lib/types";

export const RUNE_ITEMS: D2RItem[] = [
  { name: "El Rune", category: "rune", runeNumber: 1, isHighRune: false },
  { name: "Eld Rune", category: "rune", runeNumber: 2, isHighRune: false },
  { name: "Tir Rune", category: "rune", runeNumber: 3, isHighRune: false },
  { name: "Nef Rune", category: "rune", runeNumber: 4, isHighRune: false },
  { name: "Eth Rune", category: "rune", runeNumber: 5, isHighRune: false },
  { name: "Ith Rune", category: "rune", runeNumber: 6, isHighRune: false },
  { name: "Tal Rune", category: "rune", runeNumber: 7, isHighRune: false },
  { name: "Ral Rune", category: "rune", runeNumber: 8, isHighRune: false },
  { name: "Ort Rune", category: "rune", runeNumber: 9, isHighRune: false },
  { name: "Thul Rune", category: "rune", runeNumber: 10, isHighRune: false },
  { name: "Amn Rune", category: "rune", runeNumber: 11, isHighRune: false },
  { name: "Sol Rune", category: "rune", runeNumber: 12, isHighRune: false },
  { name: "Shael Rune", category: "rune", runeNumber: 13, isHighRune: false },
  { name: "Dol Rune", category: "rune", runeNumber: 14, isHighRune: false },
  { name: "Hel Rune", category: "rune", runeNumber: 15, isHighRune: false },
  { name: "Io Rune", category: "rune", runeNumber: 16, isHighRune: false },
  { name: "Lum Rune", category: "rune", runeNumber: 17, isHighRune: false },
  { name: "Ko Rune", category: "rune", runeNumber: 18, isHighRune: false },
  { name: "Fal Rune", category: "rune", runeNumber: 19, isHighRune: false },
  { name: "Lem Rune", category: "rune", runeNumber: 20, isHighRune: false },
  { name: "Pul Rune", category: "rune", runeNumber: 21, isHighRune: false },
  { name: "Um Rune", category: "rune", runeNumber: 22, isHighRune: false },
  { name: "Mal Rune", category: "rune", runeNumber: 23, isHighRune: false },
  { name: "Ist Rune", category: "rune", runeNumber: 24, isHighRune: false },
  { name: "Gul Rune", category: "rune", runeNumber: 25, isHighRune: false },
  { name: "Vex Rune", category: "rune", runeNumber: 26, isHighRune: true },
  { name: "Ohm Rune", category: "rune", runeNumber: 27, isHighRune: true },
  { name: "Lo Rune", category: "rune", runeNumber: 28, isHighRune: true },
  { name: "Sur Rune", category: "rune", runeNumber: 29, isHighRune: true },
  { name: "Ber Rune", category: "rune", runeNumber: 30, isHighRune: true },
  { name: "Jah Rune", category: "rune", runeNumber: 31, isHighRune: true },
  { name: "Cham Rune", category: "rune", runeNumber: 32, isHighRune: true },
  { name: "Zod Rune", category: "rune", runeNumber: 33, isHighRune: true },
];

export const HIGH_RUNE_NAMES = RUNE_ITEMS.filter((r) => (r.runeNumber ?? 0) >= 21).map(
  (r) => r.name
);

export const QUICK_TAP_RUNES: D2RItem[] = RUNE_ITEMS.filter(
  (r) => (r.runeNumber ?? 0) >= 21
);

export const KEY_ESSENCE_ITEMS: D2RItem[] = [
  { name: "Key of Terror", category: "key_essence", aliases: ["tkey", "countess key"] },
  { name: "Key of Hate", category: "key_essence", aliases: ["hkey", "summoner key"] },
  { name: "Key of Destruction", category: "key_essence", aliases: ["dkey", "nihlathak key"] },
  { name: "Twisted Essence of Suffering", category: "key_essence", aliases: ["blue essence", "andy essence"] },
  { name: "Charged Essence of Hatred", category: "key_essence", aliases: ["yellow essence", "meph essence"] },
  { name: "Burning Essence of Terror", category: "key_essence", aliases: ["red essence", "diablo essence"] },
  { name: "Festering Essence of Destruction", category: "key_essence", aliases: ["green essence", "baal essence"] },
  { name: "Token of Absolution", category: "key_essence", aliases: ["respec token"] },
  { name: "Mephisto's Brain", category: "key_essence", aliases: ["organ"] },
  { name: "Diablo's Horn", category: "key_essence", aliases: ["organ"] },
  { name: "Baal's Eye", category: "key_essence", aliases: ["organ"] },

  // Reign of the Warlock — Worldstone Shards & Colossal Ancient Statues
  { name: "Western Worldstone Shard", category: "key_essence", aliases: ["worldstone shard", "act 1 shard", "wss"] },
  { name: "Eastern Worldstone Shard", category: "key_essence", aliases: ["worldstone shard", "act 2 shard", "wss"] },
  { name: "Southern Worldstone Shard", category: "key_essence", aliases: ["worldstone shard", "act 3 shard", "wss"] },
  { name: "Deep Worldstone Shard", category: "key_essence", aliases: ["worldstone shard", "act 4 shard", "wss"] },
  { name: "Northern Worldstone Shard", category: "key_essence", aliases: ["worldstone shard", "act 5 shard", "wss"] },
  { name: "Talic's Anguish", category: "key_essence", aliases: ["colossal statue", "ancient statue"] },
  { name: "Korlic's Pain", category: "key_essence", aliases: ["colossal statue", "ancient statue"] },
  { name: "Madawc's Ire", category: "key_essence", aliases: ["colossal statue", "ancient statue"] },
  { name: "Bul-Kathos' Nightmare", category: "key_essence", aliases: ["colossal statue", "ancient statue"] },
  { name: "Worusk's End", category: "key_essence", aliases: ["colossal statue", "ancient statue"] },
];

export const UNIQUE_ITEMS: D2RItem[] = [
  // Sunder Charms (Standard)
  { name: "Cold Rupture", category: "unique", aliases: ["sunder cold", "cold sunder", "sundered"] },
  { name: "Flame Rift", category: "unique", aliases: ["sunder fire", "fire sunder", "sundered"] },
  { name: "Crack of the Heavens", category: "unique", aliases: ["sunder light", "lightning sunder", "sundered"] },
  { name: "Rotting Fissure", category: "unique", aliases: ["sunder poison", "poison sunder", "sundered"] },
  { name: "Bone Break", category: "unique", aliases: ["sunder phys", "physical sunder", "sundered"] },
  { name: "Black Cleft", category: "unique", aliases: ["sunder magic", "magic sunder", "sundered"] },

  // Helms
  { name: "Harlequin Crest", category: "unique", aliases: ["shako"] },
  { name: "Griffon's Eye", category: "unique", aliases: ["griffs", "diadem"] },
  { name: "Crown of Ages", category: "unique", aliases: ["coa"] },
  { name: "Andariel's Visage", category: "unique", aliases: ["andy", "andys"] },
  { name: "Nightwing's Veil", category: "unique", aliases: ["nwv", "spired helm"] },
  { name: "Vampire Gaze", category: "unique", aliases: ["vgaze", "gaze"] },
  { name: "Arreat's Face", category: "unique", aliases: ["arreats"] },
  { name: "Jalal's Mane", category: "unique", aliases: ["jalals"] },
  { name: "Ravenlore", category: "unique" },
  { name: "Crown of Thieves", category: "unique", aliases: ["cot"] },
  { name: "Kira's Guardian", category: "unique", aliases: ["kiras"] },
  { name: "Giant Skull", category: "unique" },
  { name: "Valkyrie Wing", category: "unique", aliases: ["valk"] },
  { name: "Stealskull", category: "unique" },
  { name: "Tarnhelm", category: "unique" },
  { name: "Peasant Crown", category: "unique" },

  // Armor
  { name: "Skin of the Vipermagi", category: "unique", aliases: ["vmagi", "vipermagi"] },
  { name: "Skullder's Ire", category: "unique", aliases: ["skullders"] },
  { name: "Shaftstop", category: "unique" },
  { name: "Duriel's Shell", category: "unique", aliases: ["duriels"] },
  { name: "Guardian Angel", category: "unique", aliases: ["ga"] },
  { name: "Ormus' Robes", category: "unique", aliases: ["ormus"] },
  { name: "Arkaine's Valor", category: "unique", aliases: ["arkaines"] },
  { name: "Leviathan", category: "unique" },
  { name: "Templar's Might", category: "unique", aliases: ["templars"] },
  { name: "Tyrael's Might", category: "unique", aliases: ["tyraels", "grail"] },
  { name: "Que-Hegan's Wisdom", category: "unique" },
  { name: "Gladiator's Bane", category: "unique", aliases: ["gbane"] },

  // Shields
  { name: "Stormshield", category: "unique", aliases: ["ss", "monarch"] },
  { name: "Herald of Zakarum", category: "unique", aliases: ["hoz"] },
  { name: "Homunculus", category: "unique", aliases: ["homunc"] },
  { name: "Darkforce Spawn", category: "unique" },
  { name: "Boneflame", category: "unique" },
  { name: "Lidless Wall", category: "unique", aliases: ["lidless"] },
  { name: "Head Hunter's Glory", category: "unique", aliases: ["hhg"] },
  { name: "Dragonscale", category: "unique" },
  { name: "Alma Negra", category: "unique" },

  // Gloves
  { name: "Chance Guards", category: "unique", aliases: ["chancies"] },
  { name: "Magefist", category: "unique" },
  { name: "Frostburn", category: "unique" },
  { name: "Dracul's Grasp", category: "unique", aliases: ["dracs"] },
  { name: "Soul Drainer", category: "unique" },
  { name: "Steelrend", category: "unique", aliases: ["rends"] },
  { name: "Bloodfist", category: "unique" },

  // Boots
  { name: "War Traveler", category: "unique", aliases: ["war travs", "travs", "wt"] },
  { name: "Gore Rider", category: "unique", aliases: ["gores"] },
  { name: "Sandstorm Trek", category: "unique", aliases: ["treks"] },
  { name: "Waterwalk", category: "unique" },
  { name: "Silkweave", category: "unique" },
  { name: "Marrowwalk", category: "unique" },
  { name: "Shadow Dancer", category: "unique", aliases: ["dancers"] },
  { name: "Hotspur", category: "unique" },

  // Belts
  { name: "Arachnid Mesh", category: "unique", aliases: ["arach", "arachs"] },
  { name: "Verdungo's Hearty Cord", category: "unique", aliases: ["dungos"] },
  { name: "Thundergod's Vigor", category: "unique", aliases: ["tgods"] },
  { name: "String of Ears", category: "unique", aliases: ["soe"] },
  { name: "Razortail", category: "unique" },
  { name: "Goldwrap", category: "unique" },
  { name: "Nosferatu's Coil", category: "unique", aliases: ["nos"] },
  { name: "Snowclash", category: "unique" },

  // Rings & Amulets
  { name: "The Stone of Jordan", category: "unique", aliases: ["soj"] },
  { name: "Bul-Kathos' Wedding Band", category: "unique", aliases: ["bk", "bk ring"] },
  { name: "Raven Frost", category: "unique", aliases: ["raven"] },
  { name: "Nagelring", category: "unique", aliases: ["nagel"] },
  { name: "Dwarf Star", category: "unique" },
  { name: "Wisp Projector", category: "unique", aliases: ["wisp"] },
  { name: "Nature's Peace", category: "unique" },
  { name: "Carrion Wind", category: "unique" },
  { name: "Mara's Kaleidoscope", category: "unique", aliases: ["maras"] },
  { name: "Highlord's Wrath", category: "unique", aliases: ["highlords"] },
  { name: "The Cat's Eye", category: "unique", aliases: ["cats eye"] },
  { name: "Seraph's Hymn", category: "unique" },
  { name: "Metalgrid", category: "unique" },
  { name: "Atma's Scarab", category: "unique" },
  { name: "Crescent Moon (Amulet)", category: "unique" },

  // Weapons
  { name: "Death's Fathom", category: "unique", aliases: ["dfathom", "fathom"] },
  { name: "Death's Web", category: "unique", aliases: ["dweb"] },
  { name: "Eschuta's Temper", category: "unique", aliases: ["eschutas"] },
  { name: "The Oculus", category: "unique", aliases: ["occy", "oculus"] },
  { name: "Titan's Revenge", category: "unique", aliases: ["titans"] },
  { name: "Thunderstroke", category: "unique", aliases: ["tstrokes"] },
  { name: "The Reaper's Toll", category: "unique", aliases: ["reapers"] },
  { name: "Tomb Reaver", category: "unique" },
  { name: "Windforce", category: "unique", aliases: ["wf"] },
  { name: "Astreon's Iron Ward", category: "unique", aliases: ["astreons"] },
  { name: "Mang Song's Lesson", category: "unique", aliases: ["mang songs"] },
  { name: "The Grandfather", category: "unique", aliases: ["gf"] },
  { name: "Death Cleaver", category: "unique", aliases: ["dc"] },
  { name: "Azurewrath", category: "unique" },
  { name: "Lightsabre", category: "unique" },
  { name: "Blade of Ali Baba", category: "unique", aliases: ["ali baba"] },
  { name: "Gull", category: "unique" },
  { name: "Wizardspike", category: "unique", aliases: ["wizzy"] },
  { name: "Bartuc's Cut-Throat", category: "unique", aliases: ["bartucs"] },
  { name: "Jade Talon", category: "unique" },
  { name: "Arm of King Leoric", category: "unique", aliases: ["aokl"] },
  { name: "Boneshade", category: "unique" },
  { name: "Ondal's Wisdom", category: "unique", aliases: ["ondals"] },
  { name: "Ribcracker", category: "unique" },
  { name: "Heaven's Light", category: "unique" },
  { name: "The Redeemer", category: "unique" },
  { name: "Schaefer's Hammer", category: "unique", aliases: ["schaefers"] },
  { name: "Stormlash", category: "unique" },
  { name: "Lacerator", category: "unique" },
  { name: "Warshrike", category: "unique" },
  { name: "Widowmaker", category: "unique" },
  { name: "Eaglehorn", category: "unique" },
  { name: "Buriza-Do Kyanon", category: "unique", aliases: ["buriza"] },
  { name: "Hone Sundan", category: "unique" },
  { name: "Kelpie Snare", category: "unique" },
  { name: "Suicide Branch", category: "unique" },

  // Unique Charms / Jewels
  { name: "Gheed's Fortune", category: "unique", aliases: ["gheeds"] },
  { name: "Annihilus", category: "unique", aliases: ["anni"] },
  { name: "Hellfire Torch", category: "unique", aliases: ["torch"] },
  { name: "Rainbow Facet", category: "unique", aliases: ["facet", "rbf", "5/5"] },

  // Reign of the Warlock — Unique Grimoires
  { name: "Ars Al'Diabolos", category: "unique", aliases: ["blasphemous grimoire", "warlock grimoire"] },
  { name: "Ars Tor'Baalos", category: "unique", aliases: ["blasphemous compendium", "warlock grimoire"] },
  { name: "Ars Dul'Mephistos", category: "unique", aliases: ["occult tome", "warlock grimoire"] },
  { name: "Measured Wrath", category: "unique", aliases: ["burnt text", "warlock grimoire"] },

  // Reign of the Warlock — Other Uniques
  { name: "Dreadfang", category: "unique", aliases: ["legend sword"] },
  { name: "Bloodpact Shard", category: "unique", aliases: ["mithril point"] },
  { name: "Wraithstep", category: "unique", aliases: ["mirrored boots"] },
  { name: "Sling", category: "unique", aliases: ["warlock ring"] },
  { name: "Opalvein", category: "unique", aliases: ["warlock ring"] },
  { name: "Entropy Locket", category: "unique", aliases: ["warlock amulet"] },
  { name: "Gheed's Wager", category: "unique", aliases: ["troll belt", "gheeds belt"] },
  { name: "Hellwarden's Will", category: "unique", aliases: ["death mask"] },

  // Reign of the Warlock — Latent Sunder Charms
  { name: "Latent Cold Rupture", category: "unique", aliases: ["latent sunder", "sundered", "sunder cold", "cold sunder"] },
  { name: "Latent Flame Rift", category: "unique", aliases: ["latent sunder", "sundered", "sunder fire", "fire sunder"] },
  { name: "Latent Crack of the Heavens", category: "unique", aliases: ["latent sunder", "sundered", "sunder light", "lightning sunder"] },
  { name: "Latent Rotting Fissure", category: "unique", aliases: ["latent sunder", "sundered", "sunder poison", "poison sunder"] },
  { name: "Latent Bone Break", category: "unique", aliases: ["latent sunder", "sundered", "sunder phys", "physical sunder"] },
  { name: "Latent Black Cleft", category: "unique", aliases: ["latent sunder", "sundered", "sunder magic", "magic sunder"] },

  // Reign of the Warlock — Renewed Sunder Charms
  { name: "Renewed Cold Rupture", category: "unique", aliases: ["renewed sunder", "sundered", "cold sunder"] },
  { name: "Renewed Flame Rift", category: "unique", aliases: ["renewed sunder", "sundered", "fire sunder"] },
  { name: "Renewed Crack of the Heavens", category: "unique", aliases: ["renewed sunder", "sundered", "light sunder"] },
  { name: "Renewed Rotting Fissure", category: "unique", aliases: ["renewed sunder", "sundered", "poison sunder"] },
  { name: "Renewed Bone Break", category: "unique", aliases: ["renewed sunder", "sundered", "phys sunder"] },
  { name: "Renewed Black Cleft", category: "unique", aliases: ["renewed sunder", "sundered", "magic sunder"] },
];

export const SET_ITEMS: D2RItem[] = [
  { name: "Tal Rasha's Guardianship", category: "set", aliases: ["tal armor", "tals armor"] },
  { name: "Tal Rasha's Adjudication", category: "set", aliases: ["tal ammy", "tals amulet"] },
  { name: "Tal Rasha's Horadric Crest", category: "set", aliases: ["tal mask", "tal helm"] },
  { name: "Tal Rasha's Lidless Eye", category: "set", aliases: ["tal orb"] },
  { name: "Tal Rasha's Fine-Spun Cloth", category: "set", aliases: ["tal belt"] },
  { name: "Immortal King's Soul Cage", category: "set", aliases: ["ik armor"] },
  { name: "Immortal King's Stone Crusher", category: "set", aliases: ["ik maul"] },
  { name: "Immortal King's Detail", category: "set", aliases: ["ik belt"] },
  { name: "Immortal King's Forge", category: "set", aliases: ["ik gloves"] },
  { name: "Immortal King's Pillar", category: "set", aliases: ["ik boots"] },
  { name: "Immortal King's Will", category: "set", aliases: ["ik helm"] },
  { name: "Guillaume's Face", category: "set", aliases: ["gface"] },
  { name: "Laying of Hands", category: "set", aliases: ["loh"] },
  { name: "Trang-Oul's Claws", category: "set", aliases: ["trangs gloves"] },
  { name: "Trang-Oul's Scales", category: "set", aliases: ["trangs armor"] },
  { name: "Trang-Oul's Girth", category: "set", aliases: ["trangs belt"] },
  { name: "Trang-Oul's Guise", category: "set", aliases: ["trangs helm"] },
  { name: "Trang-Oul's Wing", category: "set", aliases: ["trangs shield"] },
  { name: "Aldur's Advance", category: "set", aliases: ["aldurs boots"] },
  { name: "Natalya's Mark", category: "set", aliases: ["nat claw"] },
  { name: "M'avina's True Sight", category: "set", aliases: ["mav diadem"] },
  { name: "Griswold's Valor", category: "set", aliases: ["gris helm"] },
  { name: "Griswold's Redemption", category: "set", aliases: ["gris weapon"] },
  { name: "Griswold's Honor", category: "set", aliases: ["gris shield"] },
  { name: "Naj's Puzzler", category: "set", aliases: ["naj staff", "tele staff"] },
  { name: "Angelic Wings", category: "set", aliases: ["angelic ammy"] },
  { name: "Angelic Halo", category: "set", aliases: ["angelic ring"] },

  // Reign of the Warlock — Bane's Garments & Horazon's Splendor
  { name: "Bane's Oathmaker", category: "set", aliases: ["bane kris", "banes garments"] },
  { name: "Bane's Wraithskin", category: "set", aliases: ["bane armor", "banes garments"] },
  { name: "Bane's Authority", category: "set", aliases: ["bane belt", "banes garments"] },
  { name: "Horazon's Countenance", category: "set", aliases: ["horazon helm", "horazons splendor"] },
  { name: "Horazon's Dominion", category: "set", aliases: ["horazon armor", "horazons splendor"] },
  { name: "Horazon's Hold", category: "set", aliases: ["horazon gloves", "horazons splendor"] },
  { name: "Horazon's Legacy", category: "set", aliases: ["horazon boots", "horazons splendor"] },
  { name: "Horazon's Secrets", category: "set", aliases: ["horazon grimoire", "occult codex", "horazons splendor"] },
];

export const BASE_AND_CHARM_ITEMS: D2RItem[] = [
  { name: "Monarch", category: "base", aliases: ["4os monarch"] },
  { name: "Mage Plate", category: "base", aliases: ["mp", "3os mp"] },
  { name: "Archon Plate", category: "base", aliases: ["ap", "enigma base"] },
  { name: "Dusk Shroud", category: "base", aliases: ["ds"] },
  { name: "Sacred Armor", category: "base", aliases: ["eth sacred armor", "fortitude base"] },
  { name: "Phase Blade", category: "base", aliases: ["pb", "5os pb", "grief base"] },
  { name: "Berserker Axe", category: "base", aliases: ["ba", "zerker"] },
  { name: "Thresher", category: "base", aliases: ["4os thresher", "eth thresher"] },
  { name: "Giant Thresher", category: "base", aliases: ["gt", "4os gt"] },
  { name: "Great Poleaxe", category: "base", aliases: ["gpa"] },
  { name: "Cryptic Axe", category: "base", aliases: ["ca"] },
  { name: "Sacred Targe", category: "base", aliases: ["st", "45@ st"] },
  { name: "Vortex Shield", category: "base", aliases: ["exile base"] },
  { name: "Grand Matron Bow", category: "base", aliases: ["gmb", "+3 gmb"] },
  { name: "Greater Talons", category: "base", aliases: ["gt", "mosaic base"] },
  { name: "Runic Talons", category: "base", aliases: ["rt", "mosaic base"] },
  { name: "Flail", category: "base", aliases: ["4os flail", "5os flail", "hoto base", "cta base"] },
  { name: "Crystal Sword", category: "base", aliases: ["4os cs", "5os cs"] },
  { name: "Grand Charm (Skiller)", category: "charm", aliases: ["gc", "skiller"] },
  { name: "Small Charm", category: "charm", aliases: ["sc", "7mf", "20life", "5@"] },
  { name: "Large Charm", category: "charm", aliases: ["lc"] },
  { name: "Rare Jewel", category: "jewel", aliases: ["fhr jewel"] },
  { name: "Magic Jewel (15 IAS / 40 ED)", category: "jewel", aliases: ["15/40", "ias jewel"] },

  // Reign of the Warlock — Colossal Ancient Jewels
  { name: "Defender's Bile", category: "jewel", aliases: ["colossal jewel", "poison jewel"] },
  { name: "Guardian's Thunder", category: "jewel", aliases: ["colossal jewel", "lightning jewel"] },
  { name: "Protector's Frost", category: "jewel", aliases: ["colossal jewel", "cold jewel"] },
  { name: "Defender's Fire", category: "jewel", aliases: ["colossal jewel", "fire jewel"] },
  { name: "Protector's Stone", category: "jewel", aliases: ["colossal jewel", "physical jewel"] },
  { name: "Guardian's Light", category: "jewel", aliases: ["colossal jewel", "magic jewel"] },

  // Reign of the Warlock — Grimoire Bases (Warlock Offhands)
  { name: "Grimoire", category: "base", aliases: ["warlock base"] },
  { name: "Compendium", category: "base", aliases: ["warlock base"] },
  { name: "Tome", category: "base", aliases: ["warlock base"] },
  { name: "Codex", category: "base", aliases: ["warlock base"] },
  { name: "Old Book", category: "base", aliases: ["warlock base"] },
  { name: "Possessed Grimoire", category: "base", aliases: ["warlock base"] },
  { name: "Possessed Compendium", category: "base", aliases: ["warlock base"] },
  { name: "Dark Tome", category: "base", aliases: ["warlock base"] },
  { name: "Dark Codex", category: "base", aliases: ["warlock base"] },
  { name: "Burnt Text", category: "base", aliases: ["warlock base"] },
  { name: "Blasphemous Grimoire", category: "base", aliases: ["warlock base", "elite grimoire"] },
  { name: "Blasphemous Compendium", category: "base", aliases: ["warlock base", "elite grimoire"] },
  { name: "Occult Tome", category: "base", aliases: ["warlock base", "elite grimoire"] },
  { name: "Occult Codex", category: "base", aliases: ["warlock base", "elite grimoire"] },
  { name: "Forgotten Volume", category: "base", aliases: ["warlock base", "elite grimoire"] },
];

export const ALL_D2R_ITEMS: D2RItem[] = [
  ...RUNE_ITEMS,
  ...KEY_ESSENCE_ITEMS,
  ...UNIQUE_ITEMS,
  ...SET_ITEMS,
  ...BASE_AND_CHARM_ITEMS,
];

export function searchD2RItems(query: string, limit = 12): D2RItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const exactOrPrefix: D2RItem[] = [];
  const contains: D2RItem[] = [];

  for (const item of ALL_D2R_ITEMS) {
    const nameLower = item.name.toLowerCase();
    const aliasMatch = item.aliases?.some((a) => a.toLowerCase().includes(q));
    if (nameLower.startsWith(q) || item.aliases?.some((a) => a.toLowerCase() === q)) {
      exactOrPrefix.push(item);
    } else if (nameLower.includes(q) || aliasMatch) {
      contains.push(item);
    }
  }

  return [...exactOrPrefix, ...contains].slice(0, limit);
}
