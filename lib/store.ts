import fs from "node:fs";
import path from "node:path";

export type Mode = "Crystal" | "Sword" | "Axe" | "UHC" | "Mace" | "SMP";
export const MODES: Mode[] = ["Crystal", "Sword", "Axe", "UHC", "Mace", "SMP"];
export const TIERS = ["HT1", "LT1", "HT2", "LT2", "HT3", "LT3", "HT4", "LT4", "HT5", "LT5"] as const;
export type Tier = typeof TIERS[number];

export type Result = {
  id: string; player: string; mode: Mode; tier: Tier; tester: string; discordUserId?: string; createdAt: string;
};

const file = path.join(process.cwd(), "data", "results.json");
let memory: Result[] | null = null;

function load(): Result[] {
  if (memory) return memory;
  try { memory = JSON.parse(fs.readFileSync(file, "utf8")) as Result[]; }
  catch { memory = []; }
  return memory;
}

function save(data: Result[]) {
  memory = data;
  try { fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n"); } catch { /* read-only deployments keep memory state */ }
}

export function getResults() { return [...load()].sort((a,b) => +new Date(b.createdAt) - +new Date(a.createdAt)); }
export function addResult(result: Omit<Result, "id" | "createdAt">) {
  const item: Result = { ...result, id: `r-${Date.now()}`, createdAt: new Date().toISOString() };
  save([item, ...load()]);
  return item;
}

export function getPlayers() {
  const map = new Map<string, { player: string; results: Result[] }>();
  for (const r of getResults()) {
    const key = r.player.toLowerCase();
    if (!map.has(key)) map.set(key, { player: r.player, results: [] });
    map.get(key)!.results.push(r);
  }
  return [...map.values()].map(({player, results}) => ({ player, results, tests: results.length, modes: new Set(results.map(r => r.mode)).size }));
}
