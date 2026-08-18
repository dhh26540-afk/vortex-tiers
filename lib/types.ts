export type Mode = "Crystal" | "Sword" | "Axe" | "UHC" | "Mace" | "SMP";
export const MODES: Mode[] = ["Crystal", "Sword", "Axe", "UHC", "Mace", "SMP"];
export const TIERS = ["HT1", "LT1", "HT2", "LT2", "HT3", "LT3", "HT4", "LT4", "HT5", "LT5"] as const;
export type Tier = typeof TIERS[number];

export type Result = {
  id: string;
  player: string;
  mode: Mode;
  tier: Tier;
  tester: string;
  discordUserId?: string;
  createdAt: string;
};
