'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';

// Pre-seeded D&D rules database for local, zero-latency lookup (<100ms per PRD)
export const RULES_DB: Record<string, { title: string; simple: string; standard: string }> = {
  'ac': {
    title: 'Armor Class (AC)',
    simple: 'How hard you are to hit. The higher this number is, the harder it is for monsters to land an attack on you.',
    standard: 'Armor Class represents the physical protection and agility of a creature. When an attack is made, the attack roll must equal or exceed the target’s Armor Class to hit.'
  },
  'hp': {
    title: 'Hit Points (HP)',
    simple: 'Your health bar. When your HP falls to zero, you knock unconscious and must roll death saves to survive.',
    standard: 'Hit Points represent a combination of physical and mental durability, the will to live, and luck. A creature’s current hit points can range from 0 to its maximum.'
  },
  'spell slot': {
    title: 'Spell Slots',
    simple: 'Your magical ammunition. To cast a spell, you must spend a slot of that spell level. Restoring them requires taking a Long Rest.',
    standard: 'Spellcasting requires expending a spell slot of the spell’s level or higher. You have a limited number of slots per level, which are fully recovered after a long rest.'
  },
  'saving throw': {
    title: 'Saving Throws',
    simple: 'An automatic roll to resist a spell, poison, or trap. You roll a d20 and add your corresponding attribute score.',
    standard: 'A saving throw (or save) represents an attempt to resist a spell, trap, poison, disease, or similar threat. Roll 1d20 + the relevant ability modifier + proficiency (if applicable).'
  },
  'blinded': {
    title: 'Blinded (Condition)',
    simple: 'You cannot see. Attack rolls against you are easier, and your own attack rolls are much harder.',
    standard: 'A blinded creature can’t see and automatically fails any ability check that requires sight. Attack rolls against the creature have advantage, and the creature’s attack rolls have disadvantage.'
  },
  'frightened': {
    title: 'Frightened (Condition)',
    simple: 'You are terrified of something. You cannot walk closer to it, and you roll attacks with disadvantage while you can see it.',
    standard: 'A frightened creature has disadvantage on ability checks and attack rolls while the source of its fear is within line of sight. The creature can’t willingly move closer to the source of its fear.'
  },
  'poisoned': {
    title: 'Poisoned (Condition)',
    simple: 'You have toxins in your blood. You feel weak and roll all attacks and checks with disadvantage.',
    standard: 'A poisoned creature has disadvantage on attack rolls and ability checks.'
  },
  'stunned': {
    title: 'Stunned (Condition)',
    simple: 'You are frozen in place and cannot act or move. Enemies hit you much easier.',
    standard: 'A stunned creature is incapacitated, can’t move, and can speak only falteringly. The creature automatically fails Strength and Dexterity saving throws, and attack rolls against it have advantage.'
  },
  'prone': {
    title: 'Prone (Condition)',
    simple: 'You are lying flat on the ground. You must spend half of your speed to stand up. Attacks against you from far away are harder, but attacks up close are easier.',
    standard: 'A prone creature’s only movement option is to crawl. The creature has disadvantage on attack rolls. An attack roll against the creature has advantage if the attacker is within 5 feet. Otherwise, the attack roll has disadvantage.'
  },
  'unconscious': {
    title: 'Unconscious (Condition)',
    simple: 'You are knocked out. You drop everything, fall flat, and cannot act. Any enemy hit from close range is an automatic critical hit.',
    standard: 'An unconscious creature is incapacitated, drops what it’s holding, and falls prone. The creature automatically fails Strength and Dexterity saving throws. Attack rolls against it have advantage, and any attack that hits is a critical hit if the attacker is within 5 feet.'
  }
};

interface RuleKeywordProps {
  word: keyof typeof RULES_DB;
  children?: React.ReactNode;
}

export function RuleLink({ word, children }: RuleKeywordProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSimple, setIsSimple] = useState(true);

  const rule = RULES_DB[word.toLowerCase()];
  if (!rule) return <span>{children || word}</span>;

  return (
    <>
      <span
        onClick={() => setIsOpen(true)}
        style={{
          borderBottom: '1px dashed var(--color-accent-400)',
          color: 'var(--color-accent-300)',
          cursor: 'pointer',
          fontWeight: 'var(--weight-semibold)',
          paddingBottom: '1px'
        }}
      >
        {children || rule.title}
      </span>

      {/* Rules overlay bottom sheet / modal */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 'var(--z-modal)',
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-4)'
          }}
          onClick={() => setIsOpen(false)}
        >
          <div
            className="card card--raised texture-linen animate-fadeInUp"
            style={{ width: '100%', maxWidth: '440px', padding: 'var(--space-6)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-4)' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)' }}>{rule.title}</h3>
              <button onClick={() => setIsOpen(false)} className="btn btn--ghost btn--sm"><X size={14} /></button>
            </div>

            {/* Toggle tabs */}
            <div className="flex" style={{
              background: 'var(--color-bg-deep)',
              padding: '3px',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-4)'
            }}>
              <button
                onClick={() => setIsSimple(true)}
                className="btn btn--sm"
                style={{
                  flex: 1,
                  background: isSimple ? 'var(--color-bg-raised)' : 'transparent',
                  color: isSimple ? 'var(--color-accent-300)' : 'var(--color-text-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: isSimple ? 'var(--shadow-glow)' : 'none'
                }}
              >
                Simple Vibe (Beginner)
              </button>
              <button
                onClick={() => setIsSimple(false)}
                className="btn btn--sm"
                style={{
                  flex: 1,
                  background: !isSimple ? 'var(--color-bg-raised)' : 'transparent',
                  color: !isSimple ? 'var(--color-accent-300)' : 'var(--color-text-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: !isSimple ? 'var(--shadow-glow)' : 'none'
                }}
              >
                Full SRD Rules
              </button>
            </div>

            {/* Content box */}
            <div style={{
              background: 'var(--color-bg-deep)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-4)',
              minHeight: '100px',
              lineHeight: '1.6'
            }}>
              {isSimple ? (
                <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--color-text-primary)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)' }}>
                   {rule.simple}
                </p>
              ) : (
                <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                   {rule.standard}
                </p>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end" style={{ marginTop: 'var(--space-4)' }}>
              <button onClick={() => setIsOpen(false)} className="btn btn--secondary btn--sm">
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
