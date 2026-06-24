'use client';

import React, { useState, useEffect } from 'react';
import { DieType } from '@realm/shared';

interface DiceRollerModalProps {
  campaignId: string;
  isOpen: boolean;
  onClose: () => void;
  presetContext?: string;
  presetModifier?: number;
}

/**
 * Legacy modal-style dice roller used on the Campaign Hub and Character Sheet pages.
 * The Live Session page uses the inline DiceRoller tray instead.
 */
export default function DiceRollerModal({ campaignId, isOpen, onClose, presetContext = '', presetModifier = 0 }: DiceRollerModalProps) {
  const [selectedDie, setSelectedDie] = useState<DieType>('d20');
  const [modifier, setModifier] = useState<number>(presetModifier);
  const [context, setContext] = useState<string>(presetContext);
  const [isRolling, setIsRolling] = useState(false);
  const [rollResult, setRollResult] = useState<{ roll: number; total: number; die: DieType } | null>(null);

  useEffect(() => {
    setModifier(presetModifier);
    setContext(presetContext);
  }, [presetContext, presetModifier]);

  if (!isOpen) return null;

  const diceOptions: DieType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];

  const handleRoll = () => {
    setIsRolling(true);
    setRollResult(null);

    setTimeout(() => {
      const sides = parseInt(selectedDie.substring(1));
      const rolledValue = Math.floor(Math.random() * sides) + 1;
      const total = rolledValue + modifier;
      setRollResult({ roll: rolledValue, total, die: selectedDie });
      setIsRolling(false);

      // Natural 20 confetti
      if (selectedDie === 'd20' && rolledValue === 20) {
        try {
          import('canvas-confetti').then((confetti) => {
            confetti.default({
              particleCount: 80,
              spread: 60,
              origin: { y: 0.7 },
              colors: ['#f59e0b', '#fbbf24', '#fef08a', '#d97706'],
            });
          });
        } catch {}
      }
    }, 500);
  };

  const isCrit = rollResult && rollResult.die === 'd20' && rollResult.roll === 20;
  const isFumble = rollResult && rollResult.die === 'd20' && rollResult.roll === 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 animate-fadeIn"
      style={{ background: 'rgba(0,0,0,0.5)', zIndex: 'var(--z-dice)' }}
      onClick={onClose}
    >
      <div
        className="card texture-linen animate-fadeInUp"
        style={{
          width: '100%',
          maxWidth: '500px',
          marginBottom: 'var(--space-4)',
          background: 'var(--color-bg-raised)',
          padding: 'var(--space-6)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--text-lg)', fontFamily: 'var(--font-display)' }}>
             {context ? `Roll: ${context}` : 'Dice Roller'}
          </h3>
          <button onClick={onClose} className="btn btn--ghost btn--sm"></button>
        </div>

        {/* Dice selection */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: 'var(--space-4)' }}>
          {diceOptions.map((die) => (
            <button
              key={die}
              onClick={() => { setSelectedDie(die); setRollResult(null); }}
              className={`dice-tray__die-btn ${selectedDie === die ? 'dice-tray__die-btn--selected' : ''}`}
              style={{ flex: 1 }}
            >
              {die}
            </button>
          ))}
        </div>

        {/* Modifier */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>Modifier</span>
          <button onClick={() => setModifier(m => m - 1)} className="dice-tray__mod-btn">−</button>
          <span style={{ fontSize: 'var(--text-lg)', fontWeight: 'bold', minWidth: '40px', textAlign: 'center' }}>
            {modifier === 0 ? '±0' : modifier > 0 ? `+${modifier}` : modifier}
          </span>
          <button onClick={() => setModifier(m => m + 1)} className="dice-tray__mod-btn">+</button>
          {modifier !== 0 && (
            <button onClick={() => setModifier(0)} className="btn btn--ghost btn--sm" style={{ fontSize: 'var(--text-xs)' }}>Reset</button>
          )}
        </div>

        {/* Result */}
        <div style={{
          textAlign: 'center',
          padding: 'var(--space-6)',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--color-bg-deep)',
          marginBottom: 'var(--space-4)',
          border: isCrit ? '2px solid var(--color-accent-400)' : isFumble ? '2px solid var(--color-danger)' : '1px solid var(--color-border)',
          boxShadow: isCrit ? 'var(--shadow-glow-strong)' : 'none',
          minHeight: '80px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {isRolling ? (
            <span style={{ fontSize: 'var(--text-2xl)', animation: 'critHit 0.5s infinite linear', color: 'var(--color-accent-400)' }}>
              {selectedDie.toUpperCase()}
            </span>
          ) : rollResult ? (
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', fontWeight: 'var(--weight-extrabold)', color: isCrit ? 'var(--color-accent-300)' : isFumble ? 'var(--color-danger)' : 'var(--color-text-primary)' }}>
                {rollResult.total}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
                [{rollResult.roll}] {modifier !== 0 ? (modifier > 0 ? `+ ${modifier}` : `- ${Math.abs(modifier)}`) : ''}
              </div>
              {isCrit && <div style={{ marginTop: '8px', color: 'var(--color-accent-300)', fontWeight: 'bold', fontSize: 'var(--text-sm)' }}> NATURAL 20! </div>}
              {isFumble && <div style={{ marginTop: '8px', color: 'var(--color-danger)', fontWeight: 'bold', fontSize: 'var(--text-sm)' }}> Natural 1...</div>}
            </div>
          ) : (
            <span style={{ color: 'var(--color-text-tertiary)' }}>Select a die and roll</span>
          )}
        </div>

        {/* Roll button */}
        <button
          onClick={handleRoll}
          disabled={isRolling}
          className="btn btn--primary btn--lg w-full"
          style={{ fontSize: 'var(--text-lg)' }}
        >
          {isRolling ? 'Rolling...' : ` Roll ${selectedDie}`}
        </button>
      </div>
    </div>
  );
}
