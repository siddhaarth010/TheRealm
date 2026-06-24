'use client';

import React from 'react';
import { CombatParticipant } from '@realm/shared';

interface InitiativeTrackerProps {
  participants: CombatParticipant[];
  activeParticipantId: string | null;
  roundNumber: number;
  onAdvanceTurn: () => void;
  isDM: boolean;
}

export default function InitiativeTracker({ participants, activeParticipantId, roundNumber, onAdvanceTurn, isDM }: InitiativeTrackerProps) {
  // Only show when initiative has been rolled
  const hasInitiative = participants.some(p => p.initiative_roll !== null);
  if (!hasInitiative) return null;

  const sorted = [...participants]
    .filter(p => p.initiative_roll !== null)
    .sort((a, b) => a.turn_order - b.turn_order);

  return (
    <div className="initiative-strip">
      <div className="initiative-strip__label">
        <span>️</span>
        <span>Round {roundNumber}</span>
      </div>

      <div className="initiative-strip__entries">
        {sorted.map((p) => {
          const isActive = p.id === activeParticipantId;
          return (
            <div
              key={p.id}
              className={`initiative-pill ${isActive ? 'initiative-pill--active' : ''} ${p.entity_type === 'monster' ? 'initiative-pill--monster' : ''}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="initiative-pill__emoji">{p.portrait_emoji}</span>
              <span className="initiative-pill__name">{p.name}</span>
              <span className="initiative-pill__roll">{p.initiative_roll}</span>
              {isActive && (
                <span className="initiative-pill__active-label" aria-label="Active turn">
                  ACTIVE
                </span>
              )}
            </div>
          );
        })}
      </div>

      {isDM && (
        <button
          onClick={onAdvanceTurn}
          className="initiative-strip__advance-btn"
          title="End Turn → Next"
        >
          End Turn →
        </button>
      )}
    </div>
  );
}
