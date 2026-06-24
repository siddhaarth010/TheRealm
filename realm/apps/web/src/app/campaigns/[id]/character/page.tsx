'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ClipboardList, Sword, Shield, Sparkles, Backpack, Moon } from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import { useRealmData } from '../../../../context/RealmDataContext';
import { AbilityScores, Character, SKILLS } from '@realm/shared';
import DiceRoller from '../../../../components/DiceRollerModal';
import { RuleLink } from '../../../../components/RulesLookup';

export default function MobileCharacterSheetPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { getCampaignDetails, updateCharacterHp, useSpellSlot, restoreAllSpellSlots } = useRealmData();

  const campaignId = params?.id as string;
  const [activeSection, setActiveSection] = useState<'stats' | 'combat' | 'inventory' | 'spells'>('stats');
  const [showDiceTray, setShowDiceTray] = useState(false);
  const [diceContext, setDiceContext] = useState('');
  const [diceModifier, setDiceModifier] = useState(0);

  const { campaign, charactersList } = getCampaignDetails(campaignId);
  const character = charactersList.find(c => c.user_id === user?.id);

  if (!user || !campaign) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)' }}>
        <button onClick={() => router.push('/login')} className="btn btn--primary">Please Log In</button>
      </div>
    );
  }

  if (!character) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)', padding: 'var(--space-4)' }}>
        <div className="card text-center" style={{ maxWidth: '400px' }}>
          <h3>No Character Created</h3>
          <p style={{ margin: 'var(--space-4) 0' }}>You need to build a character before viewing the sheet.</p>
          <button onClick={() => router.push(`/campaigns/${campaignId}/create-character`)} className="btn btn--primary">
            Build Character
          </button>
        </div>
      </div>
    );
  }

  const handleAdjustHp = (amount: number) => {
    updateCharacterHp(character.id, character.hp_current + amount);
  };

  const handleTriggerRoll = (statName: string, modifier: number) => {
    setDiceContext(statName);
    setDiceModifier(modifier);
    setShowDiceTray(true);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg-deepest)',
      color: 'var(--color-text-primary)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header Info */}
      {/* Hero Header */}
      <header className="relative overflow-hidden" style={{
        padding: 'var(--space-8) var(--space-4) var(--space-4)',
        background: 'linear-gradient(to bottom, var(--color-bg-raised), var(--color-bg-deepest))',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-3)'
      }}>
        <div className="absolute inset-0 bg-gradient-to-tr from-[var(--color-primary)]/10 to-transparent pointer-events-none" />
        
        <div className="absolute top-4 left-4">
          <button onClick={() => router.push(`/campaigns/${campaignId}`)} className="btn btn--secondary btn--sm backdrop-blur-md bg-black/40">
            ← Hub
          </button>
        </div>

        <div className="relative group">
          <div className="absolute inset-0 bg-[var(--color-primary)] rounded-full blur-md opacity-30 group-hover:opacity-50 transition-opacity" />
          <div className="w-24 h-24 rounded-full border-2 border-[var(--color-border-accent)] bg-[var(--color-bg-surface)] flex items-center justify-center text-5xl shadow-xl relative z-10">
            {character.portrait_url}
          </div>
          <div className="absolute -bottom-2 -right-2 bg-[var(--color-bg-deepest)] border border-[var(--color-border-accent)] text-[var(--color-accent-200)] rounded-full w-8 h-8 flex items-center justify-center text-xs font-bold shadow-lg z-20">
            {character.level}
          </div>
        </div>

        <div className="text-center z-10">
          <h2 className="text-3xl font-serif font-bold text-white tracking-wide">{character.name}</h2>
          <span className="text-sm font-semibold text-[var(--color-primary)] uppercase tracking-widest mt-1 block">
            {character.race} {character.class}
          </span>
        </div>
      </header>

      {/* Quick HP & AC Panel */}
      {/* Quick HP & AC Panel */}
      <div className="glass-card flex justify-around items-center p-6 mx-4 my-6 bg-gradient-to-br from-[var(--color-bg-surface)] to-[var(--color-bg-raised)] shadow-2xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[var(--color-primary)]/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Armor Class */}
        <div className="flex flex-col items-center z-10 group cursor-pointer" onClick={() => handleTriggerRoll('Dodge', 0)}>
          <span className="text-[10px] text-[var(--color-text-tertiary)] uppercase tracking-widest font-bold mb-1">Armor</span>
          <div className="w-16 h-16 flex items-center justify-center relative">
            <svg className="absolute inset-0 w-full h-full text-[var(--color-text-tertiary)] group-hover:text-[var(--color-accent-300)] transition-colors" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" opacity="0.1" />
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <strong className="text-2xl font-serif text-[var(--color-accent-200)] mt-1">{character.ac}</strong>
          </div>
        </div>

        {/* Health */}
        <div className="flex flex-col items-center z-10">
          <span className="text-[10px] text-[var(--color-text-tertiary)] uppercase tracking-widest font-bold mb-2">Hit Points</span>
          <div className="flex items-center gap-4">
            <button onClick={() => handleAdjustHp(-1)} className="w-8 h-8 rounded-full border border-[var(--color-danger)] text-[var(--color-danger)] hover:bg-[var(--color-danger)] hover:text-white flex items-center justify-center font-bold transition-colors shadow-[0_0_10px_rgba(239,68,68,0.2)]">-</button>
            <div className="relative w-20 h-20 flex flex-col items-center justify-center">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-bg-deepest)" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke={character.hp_current > 0 ? "var(--color-success)" : "var(--color-danger)"} strokeWidth="8" strokeDasharray={`${(character.hp_current / character.hp_max) * 283} 283`} className="transition-all duration-500 ease-out" />
              </svg>
              <strong className="text-2xl font-serif leading-none">{character.hp_current}</strong>
              <span className="text-[10px] text-[var(--color-text-tertiary)]">/ {character.hp_max}</span>
            </div>
            <button onClick={() => handleAdjustHp(1)} className="w-8 h-8 rounded-full border border-[var(--color-success)] text-[var(--color-success)] hover:bg-[var(--color-success)] hover:text-white flex items-center justify-center font-bold transition-colors shadow-[0_0_10px_rgba(34,197,94,0.2)]">+</button>
          </div>
        </div>

        {/* Speed */}
        <div className="flex flex-col items-center z-10">
          <span className="text-[10px] text-[var(--color-text-tertiary)] uppercase tracking-widest font-bold mb-1">Speed</span>
          <div className="w-16 h-16 rounded-full border-2 border-dashed border-[var(--color-border)] flex flex-col items-center justify-center">
            <strong className="text-xl font-serif text-[var(--color-accent-200)]">{character.speed}</strong>
            <span className="text-[10px] text-[var(--color-text-secondary)]">ft</span>
          </div>
        </div>
      </div>

      {/* Responsive Section Selection Tabs */}
      <div className="flex bg-[var(--color-bg-deep)] mx-4 p-1 rounded-xl shadow-inner border border-[var(--color-border)]">
        <button
          onClick={() => setActiveSection('stats')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeSection === 'stats' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--color-text-tertiary)] hover:text-white'}`}
        >
          Stats
        </button>
        <button
          onClick={() => setActiveSection('combat')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeSection === 'combat' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--color-text-tertiary)] hover:text-white'}`}
        >
          Combat
        </button>
        <button
          onClick={() => setActiveSection('spells')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeSection === 'spells' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--color-text-tertiary)] hover:text-white'}`}
        >
          Spells
        </button>
        <button
          onClick={() => setActiveSection('inventory')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeSection === 'inventory' ? 'bg-[var(--color-primary)] text-white shadow-md' : 'text-[var(--color-text-tertiary)] hover:text-white'}`}
        >
          Items
        </button>
      </div>

      {/* Main Tab Content */}
      <div style={{ flex: 1, padding: 'var(--space-4)', overflowY: 'auto' }}>
        
        {/* STATS SECTION */}
        {activeSection === 'stats' && (
          <>
          <div className="grid grid-cols-2 gap-4 animate-fadeIn">
            {Object.entries(character.ability_scores).map(([name, score], index) => {
              const mod = Math.floor((score - 10) / 2);
              return (
                <div
                  key={name}
                  onClick={() => handleTriggerRoll(`${name} Check`, mod)}
                  className="relative overflow-hidden glass-card p-4 flex flex-col items-center justify-center cursor-pointer group hover-lift border border-[var(--color-border)] hover:border-[var(--color-primary)]/50 transition-all"
                >
                  <div className={`absolute -inset-4 bg-gradient-to-br from-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity`} />
                  <span className="text-[10px] text-[var(--color-text-tertiary)] uppercase tracking-widest font-bold mb-1 relative z-10">
                    {name}
                  </span>
                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center shadow-inner mb-2 group-hover:bg-black/60 transition-colors">
                    <h3 className="text-3xl font-serif text-[var(--color-accent-100)]">{score}</h3>
                  </div>
                  <span className={`text-sm font-bold relative z-10 px-3 py-0.5 rounded-full ${mod >= 0 ? 'bg-[var(--color-success)]/20 text-[var(--color-success)] border border-[var(--color-success)]/30' : 'bg-[var(--color-danger)]/20 text-[var(--color-danger)] border border-[var(--color-danger)]/30'}`}>
                    {mod >= 0 ? `+${mod}` : mod}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Skills List */}
          <div className="glass-card p-4 mt-4 border border-[var(--color-border)] animate-fadeIn">
            <h4 className="text-sm font-bold text-[var(--color-accent-300)] mb-3 flex items-center gap-2"><ClipboardList size={16} /> Skills</h4>
            <div style={{ columns: 1, columnGap: 'var(--space-4)' }}>
              {Object.entries(SKILLS).map(([skillName, ability]) => {
                const abilityScore = character.ability_scores[ability as keyof AbilityScores];
                const baseMod = Math.floor((abilityScore - 10) / 2);
                const isProficient = character.skills[skillName] === true;
                const totalMod = isProficient ? baseMod + 2 : baseMod;
                return (
                  <div
                    key={skillName}
                    className="skill-row"
                    onClick={() => handleTriggerRoll(`${skillName} Check`, totalMod)}
                  >
                    <span className={`skill-row__prof ${isProficient ? 'skill-row__prof--active' : ''}`} />
                    <span className="skill-row__name">{skillName}</span>
                    <span className="skill-row__ability">{ability}</span>
                    <span className="skill-row__modifier">
                      {totalMod >= 0 ? `+${totalMod}` : totalMod}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          </>
        )}

        {/* COMBAT / ATTACKS SECTION */}
        {activeSection === 'combat' && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            {character.inventory.filter(i => (i.mechanics_text || i.description || '').includes('damage')).map((weapon) => (
              <div key={weapon.id} className="glass-card p-4 flex justify-between items-center hover-lift border border-[var(--color-border)] group hover:border-[var(--color-accent-400)]/50 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-black/30 border border-[var(--color-border)] flex items-center justify-center text-lg shadow-inner group-hover:border-[var(--color-accent-400)]/50 transition-colors">
                    <Sword size={24} className="opacity-20 absolute top-2 right-2" />
                  </div>
                  <div>
                    <strong className="text-lg font-serif text-[var(--color-accent-100)]">{weapon.name}</strong>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">{weapon.mechanics_text || weapon.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleTriggerRoll(`${weapon.name} Attack`, 3)}
                  className="btn btn--sm bg-[var(--color-accent-500)]/20 text-[var(--color-accent-300)] border border-[var(--color-accent-500)]/30 hover:bg-[var(--color-accent-500)]/40 px-4 py-2"
                >
                  Roll +5
                </button>
              </div>
            ))}

            {/* Quick Saves Roller - ALL 6 STATS */}
            <div className="glass-card p-4 mt-2 border border-[var(--color-border)]">
              <h4 className="text-sm font-bold text-[var(--color-accent-300)] mb-3 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-[var(--color-accent-400)]/20 flex items-center justify-center text-[10px] border border-[var(--color-accent-400)]/30"><Shield size={10} /></span> 
                Saving Throws
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'].map((attr) => {
                  const score = character.ability_scores[attr as keyof AbilityScores];
                  const mod = Math.floor((score - 10) / 2);
                  return (
                    <button
                      key={attr}
                      onClick={() => handleTriggerRoll(`${attr} Save`, mod)}
                      className="py-2 rounded-lg bg-black/30 border border-[var(--color-border)] text-xs font-bold text-[var(--color-text-secondary)] hover:bg-[var(--color-primary)]/20 hover:text-[var(--color-primary)] hover:border-[var(--color-primary)]/30 transition-all shadow-inner"
                    >
                      {attr} <span className={mod >= 0 ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}>{mod >= 0 ? `+${mod}` : mod}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SPELLS SECTION */}
        {activeSection === 'spells' && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            {Object.keys(character.spell_slots).length > 0 ? (
              <>
                <div className="glass-card p-4 border border-[var(--color-border)]">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-sm font-bold text-[var(--color-accent-300)] flex items-center gap-2"><Sparkles size={16} /> Spell Slots</h4>
                    <button
                      onClick={() => restoreAllSpellSlots(character.id)}
                      className="btn btn--secondary btn--sm"
                    >
                      <Moon size={14} className="inline mr-1" /> Long Rest
                    </button>
                  </div>
                  {Object.entries(character.spell_slots)
                    .sort(([a], [b]) => Number(a) - Number(b))
                    .map(([level, slot]) => (
                      <div key={level} className="spell-slot-row">
                        <span className="spell-slot-row__label">Level {level}</span>
                        <div className="spell-slot-row__pips">
                          {Array.from({ length: slot.max }).map((_, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                if (idx < slot.max - slot.used) {
                                  useSpellSlot(character.id, level);
                                }
                              }}
                              className={`spell-slot-pip ${idx < slot.max - slot.used ? 'spell-slot-pip--filled' : ''}`}
                              title={idx < slot.max - slot.used ? 'Click to use' : 'Used'}
                            />
                          ))}
                        </div>
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', minWidth: '40px', textAlign: 'right' }}>
                          {slot.max - slot.used}/{slot.max}
                        </span>
                      </div>
                    ))}
                </div>
              </>
            ) : (
              <div className="glass-card p-6 border border-[var(--color-border)] text-center">
                <div style={{ marginBottom: 'var(--space-2)', opacity: 0.4 }}><Sword size={32} /></div>
                <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--text-sm)' }}>
                  This character doesn&apos;t have spellcasting abilities.
                </p>
              </div>
            )}
          </div>
        )}

        {/* INVENTORY / GEAR SECTION */}
        {activeSection === 'inventory' && (
          <div className="flex flex-col gap-3 animate-fadeIn">
            {character.inventory.map((item) => (
              <div key={item.id} className="glass-panel hover-lift flex justify-between items-center" style={{ padding: 'var(--space-4)' }}>
                <div>
                  <strong>{item.name}</strong>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{item.mechanics_text || item.description}</p>
                </div>
                <span className="badge badge--accent" style={{ fontSize: '10px' }}>
                  Qty: {item.quantity}
                </span>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Floating Bottom Dice Tray Component */}
      <DiceRoller
        campaignId={campaignId}
        isOpen={showDiceTray}
        onClose={() => setShowDiceTray(false)}
        presetContext={diceContext}
        presetModifier={diceModifier}
      />
    </div>
  );
}
