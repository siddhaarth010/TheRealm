'use client';

import React, { useState } from 'react';
import { DieType, SessionEvent } from '@realm/shared';
import confetti from 'canvas-confetti';

interface DiceRollerProps {
  campaignId: string;
  sessionId: string;
  onRollResult: (message: string) => void;
  onLogEvent: (event: Omit<SessionEvent, 'id' | 'timestamp'>) => void;
  playerName: string;
}

export default function DiceRoller({ campaignId, sessionId, onRollResult, onLogEvent, playerName }: DiceRollerProps) {
  const [selectedDie, setSelectedDie] = useState<DieType>('d20');
  const [modifier, setModifier] = useState<number>(0);
  const [advantageState, setAdvantageState] = useState<'normal' | 'advantage' | 'disadvantage'>('normal');
  const [isRolling, setIsRolling] = useState(false);
  const [rollResult, setRollResult] = useState<{ roll: number; total: number; die: DieType } | null>(null);

  const diceOptions: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#f59e0b', '#fbbf24', '#fef08a', '#d97706'],
    });
  };

  const handleRoll = () => {
    setIsRolling(true);
    setRollResult(null);

    // 2D animation timing (500ms per spec — no 3D physics)
    setTimeout(() => {
      const sides = parseInt(selectedDie.substring(1));
      let roll1 = Math.floor(Math.random() * sides) + 1;
      let roll2 = Math.floor(Math.random() * sides) + 1;
      let rolledValue = roll1;
      let advStr = '';

      if (selectedDie === 'd20') {
        if (advantageState === 'advantage') {
          rolledValue = Math.max(roll1, roll2);
          advStr = ` with Advantage [${roll1}, ${roll2}]`;
        } else if (advantageState === 'disadvantage') {
          rolledValue = Math.min(roll1, roll2);
          advStr = ` with Disadvantage [${roll1}, ${roll2}]`;
        }
      }

      const total = rolledValue + modifier;

      setRollResult({ roll: rolledValue, total, die: selectedDie });
      setIsRolling(false);

      // Construct message
      const modStr = modifier === 0 ? '' : modifier > 0 ? ` + ${modifier}` : ` - ${Math.abs(modifier)}`;
      const messageContent = ` rolled ${selectedDie}${advStr}: [${rolledValue}]${modStr} = **${total}**`;
      onRollResult(messageContent);

      // Log to session events
      onLogEvent({
        session_id: sessionId,
        type: 'dice_roll',
        actor_name: playerName,
        description: `${playerName} rolled ${selectedDie}${advStr}: [${rolledValue}]${modStr} = ${total}`,
      });

      // Natural 20 celebration
      if (selectedDie === 'd20' && rolledValue === 20) {
        triggerConfetti();
      }
    }, 500);
  };

  const isCrit = rollResult && rollResult.die === 'd20' && rollResult.roll === 20;
  const isFumble = rollResult && rollResult.die === 'd20' && rollResult.roll === 1;

  return (
    <div className="dice-tray texture-linen">
      {/* Dice selection */}
      <div className="dice-tray__dice-row">
        {diceOptions.map((die) => (
          <button
            key={die}
            onClick={() => { setSelectedDie(die); setRollResult(null); }}
            className={`dice-tray__die-btn ${selectedDie === die ? 'dice-tray__die-btn--selected' : ''}`}
          >
            {die}
          </button>
        ))}
      </div>

      {/* Advantage/Disadvantage (only for d20 usually, but we'll show it generally and just apply to d20) */}
      {selectedDie === 'd20' && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
          <button 
            className={`btn btn--sm ${advantageState === 'disadvantage' ? 'btn--danger' : 'btn--ghost'}`}
            style={{ fontSize: '10px', padding: '2px 8px' }}
            onClick={() => setAdvantageState(prev => prev === 'disadvantage' ? 'normal' : 'disadvantage')}
          >
            Disadv
          </button>
          <button 
            className={`btn btn--sm ${advantageState === 'normal' ? 'btn--primary' : 'btn--ghost'}`}
            style={{ fontSize: '10px', padding: '2px 8px' }}
            onClick={() => setAdvantageState('normal')}
          >
            Normal
          </button>
          <button 
            className={`btn btn--sm ${advantageState === 'advantage' ? 'btn--success' : 'btn--ghost'}`}
            style={{ fontSize: '10px', padding: '2px 8px', background: advantageState === 'advantage' ? 'var(--color-success)' : undefined }}
            onClick={() => setAdvantageState(prev => prev === 'advantage' ? 'normal' : 'advantage')}
          >
            Adv
          </button>
        </div>
      )}

      {/* Modifier */}
      <div className="dice-tray__modifier">
        <button
          onClick={() => setModifier(prev => prev - 1)}
          className="dice-tray__mod-btn"
        >
          −
        </button>
        <span className="dice-tray__mod-value">
          {modifier === 0 ? '±0' : modifier > 0 ? `+${modifier}` : modifier}
        </span>
        <button
          onClick={() => setModifier(prev => prev + 1)}
          className="dice-tray__mod-btn"
        >
          +
        </button>
        {modifier !== 0 && (
          <button
            onClick={() => setModifier(0)}
            className="dice-tray__mod-btn"
            style={{ fontSize: '10px', color: 'var(--color-text-tertiary)' }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Roll result display */}
      <div className={`dice-tray__result ${isCrit ? 'dice-tray__result--crit' : ''} ${isFumble ? 'dice-tray__result--fumble' : ''}`}>
        {isRolling ? (
          <div className="dice-tray__rolling">
            <span style={{ animation: 'critHit 0.5s infinite linear', fontSize: '1.25rem', fontWeight: 'bold' }}>
              {selectedDie.toUpperCase()}
            </span>
          </div>
        ) : rollResult ? (
          <div className="dice-tray__roll-display">
            <span className="dice-tray__roll-value">{rollResult.roll}</span>
            {modifier !== 0 && (
              <span className="dice-tray__roll-modifier">
                {modifier > 0 ? `+${modifier}` : modifier}
              </span>
            )}
            <span className="dice-tray__roll-equals">=</span>
            <span className="dice-tray__roll-total">{rollResult.total}</span>
            {isCrit && <span className="dice-tray__crit-label">NAT 20!</span>}
            {isFumble && <span className="dice-tray__fumble-label">NAT 1</span>}
          </div>
        ) : (
          <span style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-xs)' }}>
            Select a die and roll
          </span>
        )}
      </div>

      {/* Roll button */}
      <button
        onClick={handleRoll}
        className="dice-tray__roll-btn"
        disabled={isRolling}
      >
        {isRolling ? 'Rolling...' : ` Roll ${selectedDie}`}
      </button>
    </div>
  );
}
