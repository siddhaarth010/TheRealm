'use client';

import React, { useState, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { XP_THRESHOLDS, ENCOUNTER_MULTIPLIERS } from '@realm/shared';

// SRD CR to XP mapping
const CR_TO_XP: Record<string, number> = {
  '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100,
  '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900, '11': 7200,
  '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000, '17': 18000,
  '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000,
  '24': 62000, '25': 75000, '26': 90000, '27': 105000, '28': 120000, '29': 135000, '30': 155000
};

export default function EncounterBalancerPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;

  const [partySize, setPartySize] = useState(4);
  const [partyLevel, setPartyLevel] = useState(1);
  const [monsters, setMonsters] = useState<{ id: string; cr: string; count: number }[]>([]);

  const addMonster = (cr: string) => {
    setMonsters(prev => {
      const existing = prev.find(m => m.cr === cr);
      if (existing) {
        return prev.map(m => m.cr === cr ? { ...m, count: m.count + 1 } : m);
      }
      return [...prev, { id: Math.random().toString(), cr, count: 1 }];
    });
  };

  const removeMonster = (id: string) => {
    setMonsters(prev => prev.filter(m => m.id !== id));
  };

  const updateMonsterCount = (id: string, delta: number) => {
    setMonsters(prev => prev.map(m => {
      if (m.id === id) {
        const newCount = Math.max(1, m.count + delta);
        return { ...m, count: newCount };
      }
      return m;
    }));
  };

  const encounterData = useMemo(() => {
    let totalXp = 0;
    let totalMonsters = 0;

    monsters.forEach(m => {
      totalXp += (CR_TO_XP[m.cr] || 0) * m.count;
      totalMonsters += m.count;
    });

    const thresholds = XP_THRESHOLDS[partyLevel as keyof typeof XP_THRESHOLDS] || XP_THRESHOLDS[1];
    const partyThresholds = {
      easy: thresholds.easy * partySize,
      medium: thresholds.medium * partySize,
      hard: thresholds.hard * partySize,
      deadly: thresholds.deadly * partySize,
    };

    let multiplier = 1;
    for (const em of ENCOUNTER_MULTIPLIERS) {
      if (totalMonsters >= em.min && totalMonsters <= em.max) {
        multiplier = em.multiplier;
        break;
      }
    }

    const adjustedXp = totalXp * multiplier;

    let difficulty = 'Trivial';
    let difficultyColor = 'text-gray-400';
    let difficultyBg = 'bg-gray-800';

    if (adjustedXp >= partyThresholds.deadly) {
      difficulty = 'Deadly';
      difficultyColor = 'text-danger';
      difficultyBg = 'bg-danger-20 border border-danger';
    } else if (adjustedXp >= partyThresholds.hard) {
      difficulty = 'Hard';
      difficultyColor = 'text-orange-500';
      difficultyBg = 'bg-orange-500-20 border border-orange-500';
    } else if (adjustedXp >= partyThresholds.medium) {
      difficulty = 'Medium';
      difficultyColor = 'text-warning';
      difficultyBg = 'bg-warning-20 border border-warning';
    } else if (adjustedXp >= partyThresholds.easy) {
      difficulty = 'Easy';
      difficultyColor = 'text-success';
      difficultyBg = 'bg-success-20 border border-success';
    }

    return { totalXp, adjustedXp, difficulty, difficultyColor, difficultyBg, partyThresholds };
  }, [monsters, partyLevel, partySize]);

  return (
    <div className="min-h-screen bg-deepest text-primary p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <button 
              onClick={() => router.push(`/campaigns/${campaignId}/dm-toolkit`)} 
              className="btn btn--ghost mb-4 text-secondary"
            >
              ← Back to Toolkit
            </button>
            <h1 className="text-primary mb-2">Encounter Balancer</h1>
            <p className="text-secondary">Mathematically scale your combats to perfectly challenge your party.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Party Configuration */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-surface border border-border rounded-2xl p-6">
              <h2 className="text-xl font-bold font-display mb-4 border-b border-border pb-2">The Party</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-secondary mb-1">Number of Players</label>
                  <div className="flex items-center gap-4">
                    <input type="range" min="1" max="10" value={partySize} onChange={e => setPartySize(parseInt(e.target.value))} className="w-full" style={{ accentColor: 'var(--color-accent-400)' }} />
                    <span className="font-bold text-xl w-8 text-center">{partySize}</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-secondary mb-1">Average Level</label>
                  <div className="flex items-center gap-4">
                    <input type="range" min="1" max="20" value={partyLevel} onChange={e => setPartyLevel(parseInt(e.target.value))} className="w-full" style={{ accentColor: 'var(--color-accent-400)' }} />
                    <span className="font-bold text-xl w-8 text-center">{partyLevel}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-2xl p-6">
              <h2 className="text-xl font-bold font-display mb-4 border-b border-border pb-2">Quick Add Monsters</h2>
              <div className="grid grid-cols-4 gap-2">
                {['0', '1/8', '1/4', '1/2', '1', '2', '3', '4', '5', '6', '7', '8'].map(cr => (
                  <button 
                    key={cr} 
                    onClick={() => addMonster(cr)}
                    className="bg-deep border border-border rounded p-2 text-sm font-bold hover:bg-danger-20 hover:border-danger hover:text-danger transition-colors"
                  >
                    CR {cr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results & Enemies */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* BIG RESULT BOX */}
            <div className={`rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-xl transition-all ${encounterData.difficultyBg}`}>
              <h3 className="text-sm font-bold uppercase tracking-widest text-secondary mb-2">Calculated Difficulty</h3>
              <div className={`text-6xl font-display font-bold mb-4 ${encounterData.difficultyColor}`}>
                {encounterData.difficulty}
              </div>
              <div className="flex gap-8 text-lg font-mono bg-black-30 px-6 py-3 rounded-xl border border-white/10">
                <div>
                  <span className="text-tertiary text-sm block">Total XP</span>
                  {encounterData.totalXp.toLocaleString()}
                </div>
                <div>
                  <span className="text-tertiary text-sm block">Adjusted XP (Multiplier)</span>
                  {encounterData.adjustedXp.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Thresholds Bar */}
            <div className="bg-surface border border-border rounded-2xl p-6">
              <h3 className="text-sm font-bold text-secondary mb-4">Party XP Thresholds</h3>
              <div className="flex justify-between items-center text-center text-sm font-mono">
                <div className="flex-1 border-r border-border">
                  <div className="text-success mb-1">Easy</div>
                  {encounterData.partyThresholds.easy.toLocaleString()}
                </div>
                <div className="flex-1 border-r border-border">
                  <div className="text-warning mb-1">Medium</div>
                  {encounterData.partyThresholds.medium.toLocaleString()}
                </div>
                <div className="flex-1 border-r border-border">
                  <div className="text-orange-500 mb-1">Hard</div>
                  {encounterData.partyThresholds.hard.toLocaleString()}
                </div>
                <div className="flex-1">
                  <div className="text-danger mb-1">Deadly</div>
                  {encounterData.partyThresholds.deadly.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Monster List */}
            <div className="bg-surface border border-border rounded-2xl p-6 min-h-[200px]">
              <h2 className="text-xl font-bold font-display mb-4 border-b border-border pb-2">Active Enemies</h2>
              
              {monsters.length === 0 ? (
                <div className="text-center text-tertiary py-8">
                  Click the CR buttons on the left to add monsters to this encounter.
                </div>
              ) : (
                <div className="space-y-2">
                  {monsters.map(m => (
                    <div key={m.id} className="flex items-center justify-between bg-deep border border-border p-3 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="bg-danger-20 text-danger font-bold px-3 py-1 rounded">CR {m.cr}</div>
                        <div className="text-sm text-secondary">({CR_TO_XP[m.cr]} XP each)</div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex items-center bg-black rounded overflow-hidden border border-border">
                          <button onClick={() => updateMonsterCount(m.id, -1)} className="px-3 py-1 hover:bg-white/10">-</button>
                          <span className="w-8 text-center font-bold">{m.count}</span>
                          <button onClick={() => updateMonsterCount(m.id, 1)} className="px-3 py-1 hover:bg-white/10">+</button>
                        </div>
                        <button onClick={() => removeMonster(m.id)} className="text-danger hover:text-red-400 p-2">✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
