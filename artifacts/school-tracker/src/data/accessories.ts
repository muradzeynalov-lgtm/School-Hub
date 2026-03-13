export type AccessorySlot = "hat" | "glasses" | "body" | "color";

export interface Accessory {
  id: string;
  name: string;
  slot: AccessorySlot;
  cost: number;
  emoji: string;
  description: string;
}

export const ACCESSORIES: Accessory[] = [
  // Hats
  { id: "grad_cap", name: "Grad Cap", slot: "hat", cost: 0, emoji: "🎓", description: "The classic grad cap" },
  { id: "crown", name: "Crown", slot: "hat", cost: 80, emoji: "👑", description: "For the top of the class" },
  { id: "wizard_hat", name: "Wizard Hat", slot: "hat", cost: 60, emoji: "🧙", description: "Knowledge is magic" },
  { id: "beanie", name: "Beanie", slot: "hat", cost: 30, emoji: "🧢", description: "Cozy study vibes" },
  { id: "cat_ears", name: "Cat Ears", slot: "hat", cost: 50, emoji: "🐱", description: "Purr-fect student" },
  { id: "party_hat", name: "Party Hat", slot: "hat", cost: 40, emoji: "🎉", description: "Celebrate every A!" },

  // Glasses
  { id: "round_glasses", name: "Round Glasses", slot: "glasses", cost: 25, emoji: "🔵", description: "Classic scholar look" },
  { id: "cool_shades", name: "Cool Shades", slot: "glasses", cost: 45, emoji: "😎", description: "Too cool for school" },
  { id: "star_glasses", name: "Star Glasses", slot: "glasses", cost: 70, emoji: "⭐", description: "You're a star!" },
  { id: "heart_glasses", name: "Heart Glasses", slot: "glasses", cost: 55, emoji: "💕", description: "Love learning" },

  // Body
  { id: "bow_tie", name: "Bow Tie", slot: "body", cost: 20, emoji: "🎀", description: "Look sharp!" },
  { id: "gold_medal", name: "Gold Medal", slot: "body", cost: 100, emoji: "🥇", description: "Champion student" },
  { id: "backpack", name: "Backpack", slot: "body", cost: 35, emoji: "🎒", description: "Always prepared" },
  { id: "cape", name: "Hero Cape", slot: "body", cost: 90, emoji: "🦸", description: "Study superhero" },

  // Colors
  { id: "color_blue", name: "Blue Skin", slot: "color", cost: 15, emoji: "🔵", description: "Ocean scholar" },
  { id: "color_green", name: "Green Skin", slot: "color", cost: 15, emoji: "🟢", description: "Nature lover" },
  { id: "color_purple", name: "Purple Skin", slot: "color", cost: 15, emoji: "🟣", description: "Royally smart" },
  { id: "color_pink", name: "Pink Skin", slot: "color", cost: 15, emoji: "🌸", description: "Pretty genius" },
  { id: "color_orange", name: "Orange Skin", slot: "color", cost: 15, emoji: "🟠", description: "Sunny attitude" },
];

export const SKIN_COLORS: Record<string, string> = {
  default: "#FBBF7C",
  color_blue: "#60A5FA",
  color_green: "#4ADE80",
  color_purple: "#C084FC",
  color_pink: "#F9A8D4",
  color_orange: "#FB923C",
};
