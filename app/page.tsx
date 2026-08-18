"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { MODES, TIERS, type Mode, type Tier, type Result } from "@/lib/types";

const modeLeaders: Record<Mode, string> = { Crystal: "VoidWalker", Sword: "DreamPvP", Axe: "Cobalt", UHC: "ClutchGod", Mace: "Steve", SMP: "Nightfall" };
const tierRank = Object.fromEntries(TIERS.map((t, i) => [t, i])) as Record<Tier, number>;

function timeAgo(value: string) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function Home() {
  const [results, setResults] = useState<Result[]>([]);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showSubmit, setShowSubmit] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ player: "", mode: "Crystal" as Mode, tier: "LT4" as Tier, tester: "", discordUserId: "" });

  async function loadResults() {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (mode !== "All") params.set("mode", mode);
    const res = await fetch(`/api/results?${params}`);
    const data = await res.json();
    setResults(data.results ?? []);
    setLoading(false);
  }

  useEffect(() => { loadResults(); }, [query, mode]);

  const allResults = results;
  const latest = allResults[0];
  const playerCount = useMemo(() => new Set(allResults.map(r => r.player.toLowerCase())).size, [allResults]);
  const leaders = useMemo(() => MODES.map(m => {
    const ranked = allResults.filter(r => r.mode === m).sort((a,b) => tierRank[a.tier] - tierRank[b.tier]);
    return { mode: m, rows: ranked.slice(0, 3) };
  }), [allResults]);

  async function submit(e: FormEvent) {
    e.preventDefault(); setMessage("Submitting…");
    const res = await fetch("/api/results", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setMessage(data.error ?? "Could not submit result"); return; }
    setMessage(`Verified ${data.result.player} as ${data.result.tier} in ${data.result.mode}.`);
    setForm({ player: "", mode: "Crystal", tier: "LT4", tester: "", discordUserId: "" });
    await loadResults();
  }

  return <main>
    <nav className="nav">
      <a className="brand" href="#top"><span className="brand-mark">V</span> VORTEX <span className="muted">TIERS</span></a>
      <div className="nav-links"><a href="#players">Players</a><a href="#leaderboards">Leaderboards</a><a href="#results">Results</a><button className="discord" onClick={() => setShowSubmit(true)}>Submit Result</button></div>
    </nav>

    <section className="hero" id="top">
      <div className="hero-copy"><div className="eyebrow">MINECRAFT PVP TIER TESTING</div><h1>Prove your skill.<br/><span>Earn your tier.</span></h1><p>Official player rankings, verified tests, and competitive leaderboards — powered by your Discord testing team.</p><div className="actions"><a className="primary" href="#leaderboards">View Leaderboards</a><a className="secondary" href="#players">Find a Player</a></div></div>
      <div className="hero-card"><div className="card-label">LATEST VERIFIED RESULT</div>{latest ? <><div className="result-player">{latest.player}</div><div className="result-mode">{latest.mode} PvP</div><div className="tier-big">{latest.tier}</div><div className="result-footer"><span>TESTED BY</span><b>{latest.tester}</b><span>{timeAgo(latest.createdAt)}</span></div></> : <div className="empty">No results yet.</div>}</div>
    </section>

    <section className="stats"><div><strong>{playerCount}</strong><span>Players in database</span></div><div><strong>6</strong><span>PvP modes</span></div><div><strong>{new Set(allResults.map(r => r.tester.toLowerCase())).size}</strong><span>Active testers</span></div><div><strong>100%</strong><span>Verified results</span></div></section>

    <section className="section" id="results"><div className="section-head"><div><div className="eyebrow">LIVE ACTIVITY</div><h2>Recent Results</h2></div><div className="filters"><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search player…"/><select value={mode} onChange={e => setMode(e.target.value)}><option>All</option>{MODES.map(m => <option key={m}>{m}</option>)}</select></div></div>
      <div className="results">{loading ? <div className="empty">Loading results…</div> : allResults.length === 0 ? <div className="empty">No matching results.</div> : allResults.map(r => <div className="result-row" key={r.id}><div className="avatar">{r.player[0].toUpperCase()}</div><div className="result-info"><b>{r.player}</b><span>{r.mode} PvP</span></div><div className="tier-pill">{r.tier}</div><div className="tester"><span>TESTER</span>{r.tester}</div><div className="time">{timeAgo(r.createdAt)}</div></div>)}</div>
    </section>

    <section className="section" id="leaderboards"><div className="section-head"><div><div className="eyebrow">RANKINGS</div><h2>Leaderboards</h2></div><span className="hint">Lower tier number = higher rank</span></div><div className="mode-grid">{leaders.map(({mode: m, rows}) => <div className="mode-card" key={m}><span className="mode-number">{String(MODES.indexOf(m)+1).padStart(2,"0")}</span><h3>{m} PvP</h3><p>Top verified players</p>{rows.length ? rows.map((r,i) => <div className="mini-rank" key={r.id}><span>{i+1}</span><b>{r.player}</b><em>{r.tier}</em></div>) : <div className="mini-rank"><span>—</span><b>{modeLeaders[m]}</b><em>—</em></div>}</div>)}</div></section>

    <section className="section tiers" id="players"><div className="section-head"><div><div className="eyebrow">TIER SYSTEM</div><h2>Competitive Rankings</h2></div></div><div className="tier-scale">{TIERS.map(t => <div key={t} className={`tier-box ${t.includes("1") ? "top" : ""}`}><b>{t}</b><span>{t.includes("1") ? "Elite" : t.includes("5") ? "Entry" : "Advanced"}</span></div>)}</div><div className="player-search"><div><strong>Looking for a player?</strong><span>Search the live result database above to find their latest verified tests.</span></div><button className="secondary" onClick={() => document.getElementById("results")?.scrollIntoView()}>Search Results</button></div></section>

    <footer><div className="brand"><span className="brand-mark">V</span> VORTEX TIERS</div><span>© 2026 Vortex Tiers. Built for competitive Minecraft.</span></footer>

    {showSubmit && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowSubmit(false); }}><div className="modal"><button className="close" onClick={() => setShowSubmit(false)}>×</button><div className="eyebrow">TESTER PORTAL</div><h2>Submit verified result</h2><p>Results are written to the local data store and immediately appear on the site.</p><form onSubmit={submit}><label>Player<input required value={form.player} onChange={e => setForm({...form,player:e.target.value})} placeholder="Minecraft username"/></label><div className="form-grid"><label>Mode<select value={form.mode} onChange={e => setForm({...form,mode:e.target.value as Mode})}>{MODES.map(m => <option key={m}>{m}</option>)}</select></label><label>Tier<select value={form.tier} onChange={e => setForm({...form,tier:e.target.value as Tier})}>{TIERS.map(t => <option key={t}>{t}</option>)}</select></label></div><label>Tester<input required value={form.tester} onChange={e => setForm({...form,tester:e.target.value})} placeholder="Tester name"/></label><label>Discord user ID <span className="optional">(optional)</span><input value={form.discordUserId} onChange={e => setForm({...form,discordUserId:e.target.value})} placeholder="123456789"/></label><button className="primary submit" type="submit">Verify & publish result</button>{message && <div className="notice">{message}</div>}</form></div></div>}
  </main>;
}
