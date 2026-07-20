'use client';

import React, { useState } from 'react';
import { CombatParticipant, Condition, SRD_CONDITIONS } from '@realm/shared';

interface ParticipantRosterProps {
  participants: CombatParticipant[];
  activeParticipantId: string | null;
  isDM: boolean;
  onUpdateHp: (participantId: string, delta: number) => void;
  onRollDeathSave: (participantId: string) => void;
  onToggleCondition: (participantId: string, condition: Condition) => void;
  onAddParticipant: (name: string, hpMax: number, portraitEmoji: string, entityType: 'character' | 'monster') => void;
  onRemoveParticipant: (participantId: string) => void;
}

const PORTRAIT_OPTIONS = ['GBL', 'ZOM', 'WLF', 'DRG', 'BAT', 'SKL', 'SPD', 'ARC', 'WAR', 'GRD', 'WIZ', 'ROG', 'GST', 'VMP', 'BER'];

export default function ParticipantRoster({
  participants,
  activeParticipantId,
  isDM,
  onUpdateHp,
  onRollDeathSave,
  onToggleCondition,
  onAddParticipant,
  onRemoveParticipant,
}: ParticipantRosterProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hpInput, setHpInput] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newHp, setNewHp] = useState('');
  const [newEmoji, setNewEmoji] = useState('GBL');
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const [conditionDuration, setConditionDuration] = useState<string>('permanent');
  const [tempHpInput, setTempHpInput] = useState('');

  const sorted = [...participants].sort((a, b) => a.turn_order - b.turn_order);

  const handleDamage = (participantId: string) => {
    const val = parseInt(hpInput);
    if (!isNaN(val) && val > 0) {
      onUpdateHp(participantId, -val);
    }
    setHpInput('');
  };

  const handleHeal = (participantId: string) => {
    const val = parseInt(hpInput);
    if (!isNaN(val) && val > 0) {
      onUpdateHp(participantId, val);
    }
    setHpInput('');
  };

  const handleAddNPC = () => {
    if (!newName.trim() || !newHp.trim()) return;
    const hp = parseInt(newHp);
    if (isNaN(hp) || hp <= 0) return;
    onAddParticipant(newName.trim(), hp, newEmoji, 'monster');
    setNewName('');
    setNewHp('');
    setNewEmoji('GBL');
    setShowAddForm(false);
  };

  const getHpPercent = (current: number, max: number) => Math.max(0, Math.min(100, (current / max) * 100));
  const getHpColor = (percent: number) => {
    if (percent > 50) return 'var(--color-hp-full)';
    if (percent > 20) return 'var(--color-hp-mid)';
    return 'var(--color-hp-low)';
  };

  return (
    <div className="participant-roster">
      <div className="participant-roster__header">
        <h3>Combat Participants</h3>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
          {participants.length} {participants.length === 1 ? 'combatant' : 'combatants'}
        </span>
      </div>

      <div className="participant-roster__list">
        {sorted.map(p => {
          const isActive = p.id === activeParticipantId;
          const isSelected = p.id === selectedId;
          const hpPct = getHpPercent(p.hp_current, p.hp_max);

          const isDead = p.conditions.includes('Dead');

          return (
            <div key={p.id} className={`participant-row ${isActive ? 'participant-row--active' : ''} ${isDead ? 'opacity-50 grayscale' : ''}`}>
              {/* Main info row */}
              <div
                className="participant-row__main"
                onClick={() => isDM ? setSelectedId(isSelected ? null : p.id) : null}
                style={{ cursor: isDM ? 'pointer' : 'default' }}
              >
                {/* Portrait */}
                <div className={`participant-row__avatar ${p.entity_type === 'monster' ? 'participant-row__avatar--monster' : ''}`}>
                  {p.portrait_emoji}
                </div>

                {/* Name + type badge */}
                <div className="participant-row__info">
                  <div className="participant-row__name">
                    {p.name}
                    {isActive && <span className="participant-row__turn-badge">TURN</span>}
                  </div>
                  <span className={`participant-row__type badge ${p.entity_type === 'monster' ? 'badge--danger' : 'badge--accent'}`}>
                    {p.entity_type === 'monster' ? 'NPC' : 'PC'}
                  </span>
                </div>

                {/* HP display */}
                <div className="participant-row__hp">
                  <div className="participant-row__hp-numbers">
                    <strong style={{ color: getHpColor(hpPct) }}>{p.hp_current}</strong>
                    <span style={{ color: 'var(--color-text-tertiary)' }}>/{p.hp_max}</span>
                  </div>
                  <div className="hp-bar">
                    <div
                      className="hp-bar__fill"
                      style={{
                        width: `${hpPct}%`,
                        backgroundColor: getHpColor(hpPct)
                      }}
                    />
                  </div>
                </div>

                {/* Death Saves (if Unconscious) */}
                {p.death_saves && p.hp_current === 0 && !p.conditions.includes('Dead') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginLeft: 'var(--space-2)' }}>
                    <div style={{ display: 'flex', gap: '8px', fontSize: '10px', fontWeight: 'bold' }}>
                      <span style={{ color: 'var(--color-success)' }}>
                        SUCC: {[...Array(3)].map((_, i) => (
                          <span key={`s-${i}`} style={{ opacity: i < (p.death_saves?.successes || 0) ? 1 : 0.3 }}>[+] </span>
                        ))}
                      </span>
                      <span style={{ color: 'var(--color-danger)' }}>
                        FAIL: {[...Array(3)].map((_, i) => (
                          <span key={`f-${i}`} style={{ opacity: i < (p.death_saves?.failures || 0) ? 1 : 0.3 }}>[x] </span>
                        ))}
                      </span>
                    </div>
                    {isActive && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onRollDeathSave(p.id); }}
                        className="btn btn--primary btn--sm" 
                        style={{ padding: '2px 8px', fontSize: '10px' }}
                      >
                        Roll Death Save
                      </button>
                    )}
                  </div>
                )}

                {/* Conditions */}
                <div className="participant-row__conditions">
                  {p.conditions.map(cond => (
                    <button
                      key={cond}
                      className="condition-badge"
                      onClick={(e) => { e.stopPropagation(); onToggleCondition(p.id, cond); }}
                      title={`Remove ${cond}`}
                    >
                      {cond} 
                    </button>
                  ))}
                </div>
              </div>

              {/* Expanded controls (DM only, on select) */}
              {isDM && isSelected && (
                <div className="participant-row__controls" onClick={(e) => e.stopPropagation()}>
                  {/* Damage / Heal */}
                  <div className="participant-row__hp-controls" style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    <input
                      type="number"
                      min="1"
                      value={hpInput}
                      onChange={(e) => setHpInput(e.target.value)}
                      placeholder="Amt"
                      className="input"
                      style={{ width: '60px', minHeight: '32px', fontSize: 'var(--text-sm)', textAlign: 'center' }}
                      autoFocus
                    />
                    <button
                      onClick={() => handleDamage(p.id)}
                      className="btn btn--sm"
                      style={{ background: 'hsla(0, 65%, 52%, 0.2)', color: 'var(--color-danger)', border: '1px solid hsla(0, 65%, 52%, 0.3)' }}
                    >
                       Dmg
                    </button>
                    <button
                      onClick={() => handleHeal(p.id)}
                      className="btn btn--sm"
                      style={{ background: 'hsla(142, 55%, 45%, 0.2)', color: 'var(--color-success)', border: '1px solid hsla(142, 55%, 45%, 0.3)' }}
                    >
                       Heal
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={tempHpInput}
                      onChange={(e) => setTempHpInput(e.target.value)}
                      placeholder="Temp"
                      className="input"
                      style={{ width: '60px', minHeight: '32px', fontSize: 'var(--text-sm)', textAlign: 'center', marginLeft: 'var(--space-2)' }}
                    />
                    <button
                      onClick={() => { /* onUpdateTempHp(p.id, parseInt(tempHpInput)); */ setTempHpInput(''); }}
                      className="btn btn--sm"
                      style={{ background: 'hsla(200, 80%, 50%, 0.2)', color: '#00ccff', border: '1px solid hsla(200, 80%, 50%, 0.3)' }}
                    >
                       Temp HP
                    </button>
                  </div>

                  {/* Conditions */}
                  <div className="participant-row__condition-picker" style={{ marginTop: 'var(--space-3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Add Condition
                      </span>
                      <select 
                        className="input" 
                        style={{ height: '24px', padding: '0 8px', fontSize: '10px' }}
                        value={conditionDuration}
                        onChange={(e) => setConditionDuration(e.target.value)}
                      >
                        <option value="permanent">Permanent</option>
                        <option value="rounds">1 Round</option>
                        <option value="until_target_turn_start">Until target turn start</option>
                        <option value="until_target_turn_end">Until target turn end</option>
                        <option value="concentration">Concentration</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {SRD_CONDITIONS.map(cond => (
                        <button
                          key={cond}
                          onClick={() => onToggleCondition(p.id, cond as Condition)}
                          className={`btn btn--sm ${p.conditions.includes(cond as Condition) ? '' : ''}`}
                          style={{
                            fontSize: '11px',
                            padding: '2px 8px',
                            minHeight: '26px',
                            background: p.conditions.includes(cond as Condition)
                              ? 'hsla(36, 84%, 52%, 0.2)'
                              : 'var(--color-bg-surface)',
                            color: p.conditions.includes(cond as Condition)
                              ? 'var(--color-accent-300)'
                              : 'var(--color-text-secondary)',
                            border: p.conditions.includes(cond as Condition)
                              ? '1px solid var(--color-border-accent)'
                              : '1px solid var(--color-border)',
                          }}
                        >
                          {cond}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Remove participant */}
                  {p.entity_type === 'monster' && (
                    <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '8px', marginTop: '4px' }}>
                      {confirmRemove === p.id ? (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-danger)' }}>Remove {p.name}?</span>
                          <button onClick={() => { onRemoveParticipant(p.id); setConfirmRemove(null); setSelectedId(null); }} className="btn btn--sm btn--danger">Yes</button>
                          <button onClick={() => setConfirmRemove(null)} className="btn btn--sm btn--secondary">No</button>
                        </div>
                      ) : (
                        <button onClick={() => setConfirmRemove(p.id)} className="btn btn--sm btn--ghost" style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-xs)' }}>
                          Remove from combat
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add NPC form (DM only) */}
      {isDM && (
        <div style={{ marginTop: 'var(--space-3)' }}>
          {showAddForm ? (
            <div className="card" style={{ padding: 'var(--space-4)', background: 'var(--color-bg-deep)', border: '1px solid var(--color-border-accent)' }}>
              <h4 style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)', color: 'var(--color-accent-300)' }}>Add NPC / Monster</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Name (e.g. Goblin Boss)"
                  className="input"
                  style={{ minHeight: '36px', fontSize: 'var(--text-sm)' }}
                  autoFocus
                />
                <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
                  <input
                    type="number"
                    min="1"
                    value={newHp}
                    onChange={(e) => setNewHp(e.target.value)}
                    placeholder="Max HP"
                    className="input"
                    style={{ width: '100px', minHeight: '36px', fontSize: 'var(--text-sm)', textAlign: 'center' }}
                  />
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', flex: 1 }}>
                    {PORTRAIT_OPTIONS.map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => setNewEmoji(emoji)}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: 'var(--radius-md)',
                          border: newEmoji === emoji ? '2px solid var(--color-accent-400)' : '1px solid var(--color-border)',
                          background: newEmoji === emoji ? 'hsla(36, 84%, 52%, 0.15)' : 'var(--color-bg-surface)',
                          cursor: 'pointer',
                          fontSize: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-2)', justifyContent: 'flex-end' }}>
                  <button onClick={() => setShowAddForm(false)} className="btn btn--secondary btn--sm">Cancel</button>
                  <button onClick={handleAddNPC} className="btn btn--primary btn--sm" disabled={!newName.trim() || !newHp.trim()}>
                    Add to Combat
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="btn btn--secondary w-full"
              style={{ borderStyle: 'dashed' }}
            >
              + Add NPC / Monster
            </button>
          )}
        </div>
      )}
    </div>
  );
}
