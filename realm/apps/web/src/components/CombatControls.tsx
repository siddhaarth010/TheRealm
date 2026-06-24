'use client';

import React, { useState } from 'react';
import { Token, Condition, SRD_CONDITIONS } from '@realm/shared';
import { Shield, Heart, Skull, X } from 'lucide-react';

interface CombatControlsProps {
  token: Token;
  onUpdateHp: (tokenId: string, newHp: number) => void;
  onUpdateConditions: (tokenId: string, conditions: Condition[]) => void;
  onClose: () => void;
}

export default function CombatControls({ token, onUpdateHp, onUpdateConditions, onClose }: CombatControlsProps) {
  const [damageInput, setDamageInput] = useState('');

  const handleDamage = () => {
    const val = parseInt(damageInput);
    if (!isNaN(val)) {
      onUpdateHp(token.id, token.hp_current - val);
    }
    setDamageInput('');
  };

  const handleHeal = () => {
    const val = parseInt(damageInput);
    if (!isNaN(val)) {
      onUpdateHp(token.id, token.hp_current + val);
    }
    setDamageInput('');
  };

  const toggleCondition = (cond: Condition) => {
    if (token.conditions.includes(cond)) {
      onUpdateConditions(token.id, token.conditions.filter(c => c !== cond));
    } else {
      onUpdateConditions(token.id, [...token.conditions, cond]);
    }
  };

  return (
    <div className="absolute top-20 right-[340px] w-72 glass-panel card--raised texture-linen p-4 pointer-events-auto z-[var(--z-modal)]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-serif font-bold text-[var(--color-text-primary)] flex items-center gap-2">
          {token.portrait_url && <span>{token.portrait_url}</span>}
          {token.name}
        </h3>
        <button onClick={onClose} className="btn btn--ghost btn--sm">
          <X size={18} />
        </button>
      </div>

      <div className="flex items-center justify-between bg-[var(--color-bg-deep)] rounded-lg p-3 mb-4 border border-[var(--color-border)]">
        <div className="text-center pl-2">
          <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-widest mb-1 font-semibold">HP</div>
          <div className="text-2xl font-bold text-[var(--color-accent-400)]">
            {token.hp_current}<span className="text-sm text-[var(--color-text-tertiary)]">/{token.hp_max}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <input
            type="number"
            value={damageInput}
            onChange={(e) => setDamageInput(e.target.value)}
            placeholder="0"
            className="input w-16 h-10 text-center"
          />
          <div className="flex flex-col gap-1">
            <button onClick={handleDamage} className="h-[18px] bg-[var(--color-danger)]/20 text-[var(--color-danger)] hover:bg-[var(--color-danger)]/30 px-3 rounded flex items-center justify-center" title="Damage">
              <Skull size={12} />
            </button>
            <button onClick={handleHeal} className="h-[18px] bg-[var(--color-success)]/20 text-[var(--color-success)] hover:bg-[var(--color-success)]/30 px-3 rounded flex items-center justify-center" title="Heal">
              <Heart size={12} />
            </button>
          </div>
        </div>
      </div>

      <div>
        <div className="text-[10px] text-[var(--color-text-secondary)] uppercase tracking-widest mb-2 font-semibold">Conditions</div>
        <div className="flex flex-wrap gap-1.5">
          {SRD_CONDITIONS.map(cond => (
            <button
              key={cond}
              onClick={() => toggleCondition(cond as Condition)}
              className={`text-xs px-2 py-1 rounded transition-all ${
                token.conditions.includes(cond as Condition)
                  ? 'bg-[var(--color-accent-500)]/20 border border-[var(--color-accent-400)]/50 text-[var(--color-accent-300)]'
                  : 'bg-[var(--color-bg-raised)] border border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-deep)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              {cond}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
