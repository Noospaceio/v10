import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { createClient } from "@supabase/supabase-js";
import WalletConnectButton from "./components/WalletConnectButton";
import { useAccount } from "wagmi";

const DAILY_LIMIT = 3;
const MAX_CHARS = 240;

// Supabase client (deine Keys – funktionieren sofort)
const supabaseUrl = "https://ljnjdguqjrevhhuwkaxg.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxqbmpkZ3VxanJldmhodXdrYXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY5NzU0NDgsImV4cCI6MjA3MjU1MTQ0OH0._MRu-P-0r7hZ8i-Oh5xnYMaRNMEr1Vzw2tlKocMC6G4";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function NoospaceMinimal() {
  const [entries, setEntries] = useState([]);
  const [text, setText] = useState("");
  const [symbol, setSymbol] = useState("✶");
  const [tags, setTags] = useState("");
  const [view, setView] = useState("spiral");
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const { address } = useAccount();

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  useEffect(() => { fetchEntries(); }, []);

  async function fetchEntries() {
    try {
      let { data, error } = await supabase.from("entries").select("*").order("date", { ascending: true });
      if (error) throw error;
      if (data) setEntries(data);
    } catch (err) {
      console.error("Fetch error:", err.message);
      setError("Could not fetch entries. Check Supabase keys or table existence.");
    }
  }

  const filtered = useMemo(() => {
    let list = entries;
    if (filter) list = list.filter(e => e.tags?.includes(filter));
    return list;
  }, [entries, filter]);

  function countToday() {
    const key = todayKey();
    return entries.filter(e => e.date?.startsWith?.(key)).length;
  }

  async function addEntry() {
    setError("");
    const trimmed = text.trim();
    const tgs = tags.split(",").map(t => t.trim().toLowerCase()).filter(Boolean).slice(0,5);

    if (!trimmed) return setError("Write a short impulse.");
    if (trimmed.length > MAX_CHARS) return setError(`Keep it under ${MAX_CHARS} characters.`);
    if (countToday() >= DAILY_LIMIT) return setError(`Daily ritual limit reached (${DAILY_LIMIT}). Return tomorrow.`);

    const entry = {
      text: trimmed,
      symbol: (symbol || "✶").slice(0,2),
      tags: tgs.length ? tgs : ["untagged"],
      wallet: address || null,
      date: new Date().toISOString(),
      stars: 0,
    };

    try {
      const { data, error } = await supabase.from("entries").insert([entry]).select();
      if (error) throw error;
      if (data) setEntries(prev => [...prev, ...data]);
      setText("");
      setTags("");
    } catch (err) {
      console.error("Insert error:", err.message);
      setError("Could not save entry.");
    }
  }

  async function starEntry(id) {
    try {
      const entry = entries.find(e => e.id === id);
      const { data, error } = await supabase.from("entries").update({ stars: (entry?.stars || 0) + 1 }).eq("id", id).select();
      if (error) throw error;
      if (data) setEntries(prev => prev.map(e => e.id === id ? data[0] : e));
    } catch (err) {
      console.error("Star error:", err.message);
      setError("Could not update stars.");
    }
  }

  async function deleteEntry(id) {
    try {
      const { error } = await supabase.from("entries").delete().eq("id", id);
      if (error) throw error;
      setEntries(prev => prev.filter(e => e.id !== id));
    } catch (err) {
      console.error("Delete error:", err.message);
      setError("Could not delete entry.");
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-neutral-800/60 bg-neutral-950/80 backdrop-blur">
        <div className="max-w-5xl mx-auto p-4 flex items-center justify-between">
          <h1 className="text-xl md:text-2xl glyph font-semibold tracking-tight flex items-center gap-2">
            ☄️ Noospace <span className="text-neutral-400 text-sm">— any↔any</span>
          </h1>
          <div className="flex items-center gap-2">
            <button onClick={() => setView('scroll')} className={'px-3 py-1.5 rounded-xl border ' + (view==='scroll' ? 'bg-neutral-200 text-neutral-900':'border-neutral-700 text-neutral-200')}>Scroll</button>
            <button onClick={() => setView('spiral')} className={'px-3 py-1.5 rounded-xl border ' + (view==='spiral' ? 'bg-neutral-200 text-neutral-900':'border-neutral-700 text-neutral-200')}>Spiral</button>
            <WalletConnectButton/>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 flex flex-col gap-4">
        {error && <div className="text-red-400">{error}</div>}

        <div className="card p-4 flex flex-col md:flex-row gap-3">
          <input value={symbol} onChange={e=>setSymbol(e.target.value)} maxLength={2} placeholder="✶" className="px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 outline-none w-24" />
          <textarea value={text} onChange={e=>setText(e.target.value)} maxLength={MAX_CHARS} placeholder="inscribe a brief impulse (≤ 240 chars)" className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 outline-none min-h-[64px]" />
          <input value={tags} onChange={e=>setTags(e.target.value)} placeholder="tags, comma-separated" className="w-56 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 outline-none" />
          <button onClick={addEntry} className="px-4 py-2 rounded-xl bg-white text-neutral-900 font-medium hover:opacity-90">Inscribe</button>
        </div>

        {view === 'scroll' && (
          <div className="grid gap-3">
            {filtered.map(e => (
              <motion.div key={e.id} className="card p-4 flex justify-between items-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <div>
                  <div className="text-lg">{e.symbol} <span className="text-neutral-300">{e.text}</span></div>
                  <div className="text-xs text-neutral-400 mt-1">{e.tags?.join(', ')}</div>
                </div>
                <div className="flex gap-2 items-center">
                  <button onClick={()=>starEntry(e.id)} className="px-2 py-1 border rounded-lg">⭐ {e.stars}</button>
                  <button onClick={()=>deleteEntry(e.id)} className="px-2 py-1 border rounded-lg">🗑️</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {view === 'spiral' && (
          <div className="relative min-h-[70vh] card overflow-hidden">
            <Spiral items={filtered} onStar={starEntry} onDelete={deleteEntry} />
          </div>
        )}
      </main>
    </div>
  );
}

function Spiral({ items, onStar, onDelete }) {
  const center = { x: 50, y: 50 }; // vw/vh
  const a = 0.6;
  const b = 0.22;

  return (
    <div className="w-full h-[70vh] relative">
      {items.map((e, i) => {
        const t = i * 0.7;
        const r = a * Math.exp(b * t) * 12;
        const vw = typeof window !== 'undefined' ? window.innerWidth/100 : 10;
        const vh = typeof window !== 'undefined' ? window.innerHeight/100 : 10;
        const x = center.x + (r * Math.cos(t)) / vw;
        const y = center.y + (r * Math.sin(t)) / vh;

        return (
          <motion.div
            key={e.id}
            className="absolute"
            initial={{ opacity: 0, scale: .9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: .5, delay: i * 0.03 }}
            style={{ left: `${x}vw`, top: `${y}vh`, transform: "translate(-50%, -50%)" }}
          >
            <div className="px-3 py-2 rounded-xl border border-neutral-700/70 bg-neutral-900/70 backdrop-blur">
              <div className="text-sm"><span className="text-xl mr-1">{e.symbol}</span>{e.text}</div>
              <div className="text-[10px] text-neutral-400 mt-1">{e.tags?.join(', ')}</div>
              <div className="flex gap-2 mt-2">
                <button onClick={()=>onStar(e.id)} className="px-2 py-1 border rounded-lg text-xs">⭐ {e.stars}</button>
                <button onClick={()=>onDelete(e.id)} className="px-2 py-1 border rounded-lg text-xs">🗑️</button>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
