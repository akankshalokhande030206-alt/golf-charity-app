import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Initialize Supabase (Ensure these are in your .env.local file)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, score, userId } = body;

    // --- 05 SCORE MANAGEMENT SYSTEM (Rolling 5 Logic) ---
    // Users must enter their last 5 golf scores (Stableford 1-45) [cite: 44, 45]
    if (action === 'ADD_SCORE') {
      // 1. Insert the new score [cite: 47]
      const { error: insertError } = await supabase
        .from('golf_scores')
        .insert([{ user_id: userId, score: score }]);

      if (insertError) throw insertError;

      // 2. Fetch all scores to enforce the "Rolling 5" rule [cite: 48]
      const { data: scores } = await supabase
        .from('golf_scores')
        .select('id')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      // 3. If more than 5 scores exist, delete the oldest ones [cite: 49]
      if (scores && scores.length > 5) {
        const idsToDelete = scores.slice(5).map(s => s.id);
        await supabase.from('golf_scores').delete().in('id', idsToDelete);
      }

      return NextResponse.json({ message: "Score updated successfully" });
    }

    // --- 06 DRAW & REWARD SYSTEM (Draw Engine) ---
    // Handles monthly prize pools and randomized draws [cite: 51, 68]
    if (action === 'RUN_DRAW') {
      // Generate 5 random winning numbers (Standard lottery-style) [cite: 57, 58]
      const winningNumbers = Array.from({ length: 5 }, () => Math.floor(Math.random() * 45) + 1);
      
      // Prize Pool Logic: Distribution is pre-defined and enforced [cite: 69]
      const totalRevenue = 10000; // Mock revenue for calculation [cite: 71]
      const prizeAllocation = totalRevenue * 0.5; // Example 50% allocation

      const pools = {
        match5: prizeAllocation * 0.40, // 40% Jackpot 
        match4: prizeAllocation * 0.35, // 35% 
        match3: prizeAllocation * 0.25  // 25% 
      };

      return NextResponse.json({ 
        winningNumbers, 
        pools,
        drawDate: new Date().toISOString() 
      });
    }

    return NextResponse.json({ error: "Action not recognized" }, { status: 400 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}