import React, { useState, useEffect } from 'react';
import { HomebrewMonster, CreatureSize, calculateEstimatedCR } from '@realm/shared';

interface MonsterEditorProps {
  initialData?: HomebrewMonster;
  onSave: (monster: HomebrewMonster) => void;
  onCancel: () => void;
}

export default function MonsterEditor({ initialData, onSave, onCancel }: MonsterEditorProps) {
  const [monster, setMonster] = useState<HomebrewMonster>(initialData || {
    id: `hb_mon_${Date.now()}`,
    name: '',
    size: 'Medium',
    type: 'humanoid',
    alignment: 'unaligned',
    ac: 10,
    hp: 10,
    speed: '30 ft.',
    abilityScores: { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 },
    cr: '1/8',
    traits: [],
    actions: []
  });

  const [dprEstimate, setDprEstimate] = useState<number>(0);
  const [attackBonus, setAttackBonus] = useState<number>(3);
  const [crCalculation, setCrCalculation] = useState(calculateEstimatedCR(10, 10, 0, 3));

  useEffect(() => {
    // Basic auto-estimator for DPR from actions
    let totalDpr = 0;
    let maxAtk = 0;
    monster.actions.forEach(a => {
      // Very naive extraction of damage numbers "1d6 + 2" -> 5.5
      if (a.damage) {
        const match = a.damage.match(/(\d+)d(\d+)(?:\s*\+\s*(\d+))?/);
        if (match) {
          const count = parseInt(match[1]);
          const die = parseInt(match[2]);
          const flat = match[3] ? parseInt(match[3]) : 0;
          totalDpr += count * ((die + 1) / 2) + flat;
        }
      }
      if (a.attackBonus && a.attackBonus > maxAtk) {
        maxAtk = a.attackBonus;
      }
    });
    setDprEstimate(totalDpr);
    setAttackBonus(maxAtk);
    
    setCrCalculation(calculateEstimatedCR(monster.hp, monster.ac, totalDpr, maxAtk));
  }, [monster.hp, monster.ac, monster.actions]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMonster(prev => ({ 
      ...prev, 
      [name]: ['ac', 'hp'].includes(name) ? parseInt(value) || 0 : value 
    }));
  };

  const handleStatChange = (stat: string, value: string) => {
    setMonster(prev => ({
      ...prev,
      abilityScores: { ...prev.abilityScores, [stat]: parseInt(value) || 0 }
    }));
  };

  return (
    <div className="glass-panel border border-[var(--color-border)] rounded-lg p-6 max-w-2xl mx-auto animate-fadeInUp max-h-[90vh] overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">{initialData ? 'Edit Monster' : 'Create Custom Monster'}</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">NAME</label>
          <input className="input w-full" name="name" value={monster.name} onChange={handleChange} placeholder="Goblin Warlord" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">SIZE</label>
          <select className="input w-full" name="size" value={monster.size} onChange={handleChange}>
            {['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-4">
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">AC</label>
          <input type="number" className="input w-full" name="ac" value={monster.ac} onChange={handleChange} />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">HP</label>
          <input type="number" className="input w-full" name="hp" value={monster.hp} onChange={handleChange} />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">SPEED</label>
          <input className="input w-full" name="speed" value={monster.speed} onChange={handleChange} />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">TARGET CR</label>
          <input className="input w-full" name="cr" value={monster.cr} onChange={handleChange} placeholder="1" />
        </div>
      </div>

      {/* Ability Scores */}
      <div className="glass-card p-4 rounded-lg mb-6">
        <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-2">ABILITY SCORES</label>
        <div className="grid grid-cols-6 gap-2">
          {Object.entries(monster.abilityScores).map(([stat, val]) => (
            <div key={stat} className="text-center">
              <div className="text-[10px] text-[var(--color-text-secondary)]">{stat}</div>
              <input type="number" className="input w-full text-center p-1 h-8" value={val} onChange={(e) => handleStatChange(stat, e.target.value)} />
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="block text-xs font-bold text-[var(--color-text-secondary)]">ACTIONS</label>
          <button 
            className="btn btn--secondary btn--sm" 
            onClick={() => setMonster(p => ({ ...p, actions: [...p.actions, { name: 'New Action', description: '', mechanics_text: '', attackBonus: 0, damage: '1d6 + 0' }] }))}
          >+ Add Action</button>
        </div>
        {monster.actions.map((act, i) => (
          <div key={i} className="glass-card p-3 rounded mb-2 border border-[var(--color-border)]">
            <div className="flex gap-2 mb-2">
              <input className="input flex-1" value={act.name} onChange={e => {
                const newActs = [...monster.actions]; newActs[i].name = e.target.value; setMonster(p => ({...p, actions: newActs}));
              }} placeholder="Action Name" />
              <input type="number" className="input w-20" placeholder="+Atk" title="Attack Bonus" value={act.attackBonus} onChange={e => {
                const newActs = [...monster.actions]; newActs[i].attackBonus = parseInt(e.target.value) || 0; setMonster(p => ({...p, actions: newActs}));
              }} />
              <input className="input w-32" placeholder="Damage (1d6+2)" value={act.damage || ''} onChange={e => {
                const newActs = [...monster.actions]; newActs[i].damage = e.target.value; setMonster(p => ({...p, actions: newActs}));
              }} />
            </div>
            <textarea className="input w-full h-16 resize-none" value={act.description} onChange={e => {
              const newActs = [...monster.actions]; newActs[i].description = e.target.value; setMonster(p => ({...p, actions: newActs}));
            }} placeholder="Description" />
            <button className="text-[var(--color-danger)] text-xs mt-1" onClick={() => {
              const newActs = [...monster.actions]; newActs.splice(i, 1); setMonster(p => ({...p, actions: newActs}));
            }}>Remove Action</button>
          </div>
        ))}
      </div>

      {/* CR Estimator Engine */}
      <div className="glass-card p-4 rounded-lg border-l-4 border-amber-500 mb-6 flex gap-4 items-center">
        <div className="shrink-0 text-center">
          <div className="text-3xl font-bold text-[var(--color-primary)]">{crCalculation.estimatedCR}</div>
          <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-widest">Estimated CR</div>
        </div>
        <div className="flex-1 text-sm text-[var(--color-text-secondary)]">
          <div className="mb-1">
            <span className="text-white">Defensive CR:</span> {crCalculation.defensiveCR} | <span className="text-white">Offensive CR:</span> {crCalculation.offensiveCR}
          </div>
          {crCalculation.warningText && (
             <div className="text-[var(--color-accent-400)] font-bold mt-1 text-xs">[!] {crCalculation.warningText}</div>
          )}
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <button className="btn btn--secondary" onClick={onCancel}>Cancel</button>
        <button className="btn btn--primary" onClick={() => onSave({ ...monster, estimated_cr: crCalculation.estimatedCR })}>Save Monster</button>
      </div>
    </div>
  );
}
