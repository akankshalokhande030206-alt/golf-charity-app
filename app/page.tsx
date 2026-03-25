// pages/index.tsx
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function GolfCharityPlatform() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [score, setScore] = useState('');
  const [drawData, setDrawData] = useState(null);
  const [loading, setLoading] = useState(false);

  // User Mock State (In production, fetch from Supabase)
  const user = { name: "Akanksha", status: "Active", charity: "Save the Oceans", won: "£450.00" };

  const handleScoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Logic: Calls the backend to store score and enforce the "Rolling 5" rule [cite: 13]
    const res = await fetch('/api/main', {
      method: 'POST',
      body: JSON.stringify({ action: 'ADD_SCORE', score: parseInt(score) }),
    });
    if (res.ok) { alert("Score added! Rolling logic applied."); setScore(''); }
    setLoading(true);
  };

  const runDraw = async () => {
    setLoading(true);
    const res = await fetch('/api/main', { method: 'POST', body: JSON.stringify({ action: 'RUN_DRAW' }) });
    const data = await res.json();
    setDrawData(data); // Displays winning numbers and prize pools [cite: 13, 17]
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8 font-sans">
      {/* Navigation Toggle for Selection Process Demo */}
      <div className="flex justify-end mb-8">
        <button onClick={() => setIsAdmin(!isAdmin)} className="text-xs text-slate-500 border border-slate-800 px-3 py-1 rounded">
          Switch to {isAdmin ? 'User View' : 'Admin View'}
        </button>
      </div>

      <main className="max-w-6xl mx-auto space-y-8">
        {!isAdmin ? (
          <>
            <motion.header initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h1 className="text-4xl font-bold tracking-tighter">Impact Dashboard</h1>
              <p className="text-slate-400">Your {user.status} subscription supports {user.charity}.</p>
            </motion.header>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Score Entry Module [cite: 13, 20] */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
                <h2 className="text-indigo-400 text-sm font-bold uppercase mb-4">Enter Score (Stableford 1-45)</h2>
                <form onSubmit={handleScoreSubmit} className="flex gap-2">
                  <input type="number" value={score} onChange={(e)=>setScore(e.target.value)} className="bg-slate-900 border border-slate-700 p-2 rounded w-full" required />
                  <button className="bg-indigo-600 px-6 py-2 rounded-lg font-bold">Submit</button>
                </form>
              </div>

              {/* Winnings Module [cite: 21] */}
              <div className="bg-white/5 border border-white/10 p-6 rounded-2xl flex justify-between items-center">
                <div>
                  <p className="text-slate-500 text-xs uppercase">Total Winnings</p>
                  <p className="text-4xl font-bold">{user.won}</p>
                </div>
                <button className="bg-white text-black px-4 py-2 rounded-full text-sm font-bold">Claim Prize</button>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">Admin Control Panel</h1>
            <div className="bg-indigo-900/20 border border-indigo-500/30 p-8 rounded-2xl text-center">
              <h2 className="mb-4 text-xl">Monthly Reward Engine</h2>
              <button onClick={runDraw} disabled={loading} className="bg-indigo-600 px-10 py-3 rounded-full font-bold">
                {loading ? "Simulating..." : "Execute Monthly Draw"}
              </button>
              {drawData && (
                <div className="mt-6 p-4 bg-black/40 rounded-xl">
                  <p className="text-sm text-slate-400 mb-2">Winning Numbers</p>
                  <div className="flex justify-center gap-2 mb-4">
                    {drawData.winningNumbers.map((n:number, i:number) => (
                      <span key={i} className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center font-bold">{n}</span>
                    ))}
                  </div>
                  <div className="text-xs flex justify-around border-t border-white/10 pt-4">
                    <span>5-Match: £{drawData.pools.match5.toFixed(2)}</span>
                    <span>4-Match: £{drawData.pools.match4.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}