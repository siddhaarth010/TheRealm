import React from 'react';
import { CombatParticipant } from '@realm/shared';

interface PartyHUDProps {
  participants: CombatParticipant[];
  onParticipantClick?: (participant: CombatParticipant) => void;
}

export default function PartyHUD({ participants, onParticipantClick }: PartyHUDProps) {
  // Usually we only want to show actual characters (the party) on the HUD, not all monsters, 
  // but if it's a small combat, maybe we show allies. Let's filter to entity_type === 'character'.
  const partyMembers = participants.filter(p => p.entity_type === 'character');

  return (
    <div className="hud-overlay flex flex-col gap-3">
      {partyMembers.map((p) => {
        const hpPercent = Math.max(0, Math.min(100, (p.hp_current / p.hp_max) * 100));
        let hpColor = 'var(--color-success)';
        if (hpPercent <= 25) hpColor = 'var(--color-danger)';
        else if (hpPercent <= 50) hpColor = 'var(--color-warning)';

        const isDead = p.conditions.includes('Dead');
        const isUnconscious = p.conditions.includes('Unconscious');

        return (
          <div 
            key={p.id}
            onClick={() => onParticipantClick && onParticipantClick(p)}
            className="flex items-center gap-3 bg-[var(--color-bg-surface)] border border-[var(--color-border)] p-2 rounded-lg cursor-pointer hover:border-[var(--color-accent-400)] transition-colors shadow-lg"
            style={{ 
              opacity: isDead || isUnconscious ? 0.7 : 1,
              filter: isDead ? 'grayscale(100%)' : 'none',
              width: '180px'
            }}
          >
            {/* Portrait */}
            <div className="w-10 h-10 rounded-full bg-[var(--color-bg-deep)] flex items-center justify-center text-xl border-2 border-[var(--color-border)] flex-shrink-0">
              {p.portrait_emoji || '👤'}
            </div>

            {/* Info & Health */}
            <div className="flex-1 min-w-0">
              <div className="text-[var(--text-sm)] font-bold text-[var(--color-text-primary)] truncate">
                {p.name}
              </div>
              <div className="text-[10px] text-[var(--color-text-secondary)] mb-1 flex justify-between">
                <span>HP</span>
                <span>{p.hp_current}/{p.hp_max}</span>
              </div>
              
              {/* HP Bar */}
              <div className="w-full h-1.5 bg-[var(--color-bg-deepest)] rounded-full overflow-hidden">
                <div 
                  className="h-full transition-all duration-300"
                  style={{ width: `${hpPercent}%`, backgroundColor: hpColor }}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
