'use client';

import React, { useState, useEffect } from 'react';
import { Character, AbilityScores } from '@realm/shared';
import { User, ArrowRight } from 'lucide-react';
import CLASSES_DATA_RAW from '../../data/srd/classes.json';

const CLASSES_DATA = CLASSES_DATA_RAW as Record<string, any>;

interface LevelUpWizardProps {
  character: Character;
  targetLevel: number;
  onComplete: (updates: Partial<Character>) => void;
  onCancel: () => void;
}

export default function LevelUpWizard({ character, targetLevel, onComplete, onCancel }: LevelUpWizardProps) {
  // Extract Class Data
  const classKey = character.class.toLowerCase();
  const classProgression = CLASSES_DATA[classKey] || {};
  const currentLevelData = classProgression[character.level.toString()] || {};
  const targetLevelData = classProgression[targetLevel.toString()] || { features: [] };
  
  // ASI is dynamically determined if 'Ability Score Improvement' is in the features array
  const isASILevel = targetLevelData.features?.some((f: any) => f.name === 'Ability Score Improvement');
  
  // Spellcasting increases
  const targetSpellcasting = targetLevelData.spellcasting;
  const currentSpellcasting = currentLevelData.spellcasting;
  const newSpellsToLearn = (targetSpellcasting?.spells_known || 0) - (currentSpellcasting?.spells_known || 0);
  const newCantripsToLearn = (targetSpellcasting?.cantrips_known || 0) - (currentSpellcasting?.cantrips_known || 0);
  const isSpellcaster = !!targetSpellcasting;
  const needsSpells = newSpellsToLearn > 0 || newCantripsToLearn > 0;

  // Determine Max Steps dynamically
  // 1. HP, 2. Features, 3. ASI (if valid), 4. Spells (if valid), 5. Summary
  const stepsList = ['Hit Points', 'Class Features'];
  if (isASILevel) stepsList.push('Ability Scores');
  if (needsSpells) stepsList.push('Spells');
  stepsList.push('Summary');
  const maxSteps = stepsList.length;

  const [stepIndex, setStepIndex] = useState(0);
  const [newHpMax, setNewHpMax] = useState<number | null>(null);
  const [asiStats, setAsiStats] = useState<AbilityScores>({ ...character.ability_scores });
  const [asiPointsLeft, setAsiPointsLeft] = useState(2);

  // HP Math
  const conModifier = Math.floor(((character.ability_scores?.CON || 10) - 10) / 2);
  const hitDie = character.class === 'Barbarian' ? 12 : 
                 ['Fighter', 'Paladin', 'Ranger'].includes(character.class) ? 10 : 
                 ['Sorcerer', 'Wizard'].includes(character.class) ? 6 : 8;
  const avgHpIncrease = Math.floor(hitDie / 2) + 1 + conModifier;

  const handleHpRoll = () => {
    const roll = Math.floor(Math.random() * hitDie) + 1;
    setNewHpMax(character.hp_max + roll + conModifier);
    setStepIndex(1);
  };

  const handleHpAverage = () => {
    setNewHpMax(character.hp_max + avgHpIncrease);
    setStepIndex(1);
  };

  const handleIncrementStat = (stat: keyof AbilityScores) => {
    if (asiPointsLeft > 0 && asiStats[stat] < 20) {
      setAsiStats(prev => ({ ...prev, [stat]: prev[stat] + 1 }));
      setAsiPointsLeft(p => p - 1);
    }
  };

  const handleDecrementStat = (stat: keyof AbilityScores) => {
    if (asiStats[stat] > character.ability_scores[stat]) {
      setAsiStats(prev => ({ ...prev, [stat]: prev[stat] - 1 }));
      setAsiPointsLeft(p => p + 1);
    }
  };

  const calculateModifier = (score: number) => {
    const mod = Math.floor((score - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  };

  const activeStepName = stepsList[stepIndex];

  return (
    <div className="fixed inset-0 z-50 flex" style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', color: 'var(--color-text-primary)' }}>
      {/* LEFT PANEL: Character Context */}
      <div style={{ width: '350px', background: 'var(--color-bg-deep)', borderRight: '1px solid var(--color-border)', padding: 'var(--space-8)', display: 'flex', flexDirection: 'column' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', color: 'var(--color-accent-400)', marginBottom: 'var(--space-2)' }}>Level Up</h1>
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4)' }}>
          <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'var(--color-bg-raised)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem', border: '2px solid var(--color-accent-600)', boxShadow: 'var(--shadow-glow)' }}>
            {character.portrait_url || <User size={48} />}
          </div>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: 'var(--text-2xl)', fontFamily: 'var(--font-display)' }}>{character.name}</h2>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-lg)', marginTop: '4px' }}>
              {character.class} <span style={{ color: 'var(--color-accent-300)' }} className="flex justify-center items-center gap-2">{character.level} <ArrowRight size={14} /> {targetLevel}</span>
            </div>
          </div>
        </div>

        <button onClick={onCancel} className="btn btn--ghost" style={{ width: '100%' }}>Cancel</button>
      </div>

      {/* MAIN PANEL: The Steps */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
        {/* Step Indicator */}
        <div className="flex justify-center gap-4" style={{ padding: 'var(--space-6)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          {stepsList.map((stepName, i) => (
            <div key={i} style={{ flex: 1, maxWidth: '100px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{
                height: '4px',
                background: stepIndex >= i ? 'var(--color-accent-500)' : 'var(--color-bg-raised)',
                borderRadius: '2px',
                boxShadow: stepIndex >= i ? 'var(--shadow-glow)' : 'none',
                transition: 'all 0.3s ease'
              }} />
              <div style={{ fontSize: '10px', textAlign: 'center', color: stepIndex >= i ? 'var(--color-text-primary)' : 'var(--color-text-tertiary)' }}>
                {stepName.toUpperCase()}
              </div>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div style={{ flex: 1, padding: 'var(--space-12)', overflowY: 'auto' }}>
          <div style={{ maxWidth: '600px', margin: '0 auto' }} className="animate-fadeInUp">
            
            {/* STEP: HIT POINTS */}
            {activeStepName === 'Hit Points' && (
              <div className="flex flex-col gap-8 text-center">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)' }}>Vitality Increased</h2>
                <p style={{ color: 'var(--color-text-secondary)' }}>As you grow stronger, your maximum hit points increase. Your hit die is a d{hitDie}, and your Constitution modifier is {calculateModifier((character.ability_scores?.CON || 10))}.</p>
                
                <div className="grid grid-cols-2 gap-6 mt-4">
                  <button onClick={handleHpAverage} className="card card--raised texture-linen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-8)', transition: 'transform 0.2s' }}>
                    <div style={{ fontSize: '3rem', color: 'var(--color-text-primary)' }}>+{avgHpIncrease}</div>
                    <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'bold' }}>Take Average</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>Consistent and safe.</div>
                  </button>

                  <button onClick={handleHpRoll} className="card card--raised texture-linen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-8)', transition: 'transform 0.2s' }}>
                    <div style={{ fontSize: '3rem', color: 'var(--color-accent-400)' }}>?</div>
                    <div style={{ fontSize: 'var(--text-lg)', fontWeight: 'bold' }}>Roll for HP</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>Leave it to fate. (1d{hitDie} + CON)</div>
                  </button>
                </div>
              </div>
            )}

            {/* STEP: CLASS FEATURES */}
            {activeStepName === 'Class Features' && (
              <div className="flex flex-col gap-6">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', textAlign: 'center' }}>Features Gained</h2>
                
                {targetLevelData.features?.length > 0 ? (
                  targetLevelData.features.map((feat: any, idx: number) => (
                    <div key={idx} className="card texture-linen" style={{ borderLeft: '4px solid var(--color-accent-500)' }}>
                      <h3 style={{ color: 'var(--color-accent-200)', fontSize: 'var(--text-lg)', marginBottom: '8px' }}>{feat.name}</h3>
                      <div style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', whiteSpace: 'pre-wrap' }}>
                        {feat.desc}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="card texture-linen text-center">
                    <p style={{ color: 'var(--color-text-secondary)' }}>No new class features gained at this level.</p>
                  </div>
                )}

                {targetSpellcasting && (
                  <div className="card texture-linen text-center">
                    <h3 style={{ color: 'var(--color-accent-200)', fontSize: 'var(--text-lg)', marginBottom: '8px' }}>Spellcasting Mastery</h3>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                      Your magical capacity has expanded. You now have access to higher level spell slots according to the {character.class} progression table.
                    </p>
                  </div>
                )}

                <div className="flex justify-end mt-8">
                  <button onClick={() => setStepIndex(stepIndex + 1)} className="btn btn--primary btn--lg">Continue</button>
                </div>
              </div>
            )}

            {/* STEP: ASI */}
            {activeStepName === 'Ability Scores' && (
              <div className="flex flex-col gap-6">
                <div className="text-center">
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)' }}>Ability Score Improvement</h2>
                  <p style={{ color: 'var(--color-text-secondary)', marginTop: '8px' }}>Allocate your points. Points remaining: <strong style={{ color: 'var(--color-accent-400)', fontSize: '1.2rem' }}>{asiPointsLeft}</strong></p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {(['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'] as (keyof AbilityScores)[]).map(stat => (
                    <div key={stat} className="card card--glass flex justify-between items-center" style={{ padding: 'var(--space-3)' }}>
                      <div>
                        <div style={{ fontWeight: 'bold', color: 'var(--color-text-primary)' }}>{stat}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{calculateModifier(asiStats[stat])}</div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => handleDecrementStat(stat)}
                          disabled={asiStats[stat] <= character.ability_scores[stat]}
                          className="btn btn--sm" style={{ padding: '0 8px', fontSize: '1.2rem' }}
                        >-</button>
                        <span style={{ fontSize: '1.2rem', width: '24px', textAlign: 'center', color: asiStats[stat] > character.ability_scores[stat] ? 'var(--color-accent-300)' : 'inherit' }}>
                          {asiStats[stat]}
                        </span>
                        <button 
                          onClick={() => handleIncrementStat(stat)}
                          disabled={asiPointsLeft === 0 || asiStats[stat] >= 20}
                          className="btn btn--sm" style={{ padding: '0 8px', fontSize: '1.2rem' }}
                        >+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end mt-8">
                  <button 
                    onClick={() => setStepIndex(stepIndex + 1)} 
                    disabled={asiPointsLeft > 0}
                    className="btn btn--primary btn--lg"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* STEP: SPELLS */}
            {activeStepName === 'Spells' && (
              <div className="flex flex-col gap-6 text-center">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)' }}>Magical Discoveries</h2>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                  You have unlocked the ability to learn new magic. 
                  <br/><br/>
                  (For this version, you can consult the Compendium to pick your spells, and they will be added manually later. In the future, a full spell picker will appear here.)
                </p>

                <div className="flex justify-center gap-6 mt-4">
                  {newCantripsToLearn > 0 && (
                    <div className="card texture-linen">
                      <div style={{ fontSize: '3rem', color: 'var(--color-accent-400)' }}>{newCantripsToLearn}</div>
                      <div style={{ fontWeight: 'bold' }}>New Cantrips</div>
                    </div>
                  )}
                  {newSpellsToLearn > 0 && (
                    <div className="card texture-linen">
                      <div style={{ fontSize: '3rem', color: 'var(--color-accent-400)' }}>{newSpellsToLearn}</div>
                      <div style={{ fontWeight: 'bold' }}>New Spells Known</div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end mt-8">
                  <button onClick={() => setStepIndex(stepIndex + 1)} className="btn btn--primary btn--lg">Continue</button>
                </div>
              </div>
            )}

            {/* STEP: SUMMARY */}
            {activeStepName === 'Summary' && (
              <div className="flex flex-col gap-6">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', textAlign: 'center' }}>Ready to Advance</h2>
                
                <div className="card texture-linen flex justify-between items-center" style={{ padding: 'var(--space-6)' }}>
                  <div className="text-center">
                    <div style={{ color: 'var(--color-text-secondary)' }}>Max HP</div>
                    <div style={{ fontSize: '2rem' }} className="flex justify-center items-center gap-2">{character.hp_max} <span style={{ color: 'var(--color-accent-500)' }} className="flex items-center gap-2"><ArrowRight size={20} /> {newHpMax}</span></div>
                  </div>
                  <div className="text-center">
                    <div style={{ color: 'var(--color-text-secondary)' }}>Level</div>
                    <div style={{ fontSize: '2rem' }} className="flex justify-center items-center gap-2">{character.level} <span style={{ color: 'var(--color-accent-500)' }} className="flex items-center gap-2"><ArrowRight size={20} /> {targetLevel}</span></div>
                  </div>
                </div>

                {isASILevel && asiPointsLeft === 0 && (
                  <div className="card texture-linen">
                    <h3 style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-4)', borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>Updated Stats</h3>
                    <div className="flex justify-between">
                      {(['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'] as (keyof AbilityScores)[]).map(stat => {
                        const isBoosted = asiStats[stat] > character.ability_scores[stat];
                        return (
                          <div key={stat} className="text-center">
                            <div style={{ fontSize: '10px', color: 'var(--color-text-tertiary)' }}>{stat}</div>
                            <div style={{ fontWeight: 'bold', color: isBoosted ? 'var(--color-accent-400)' : 'inherit' }}>{asiStats[stat]}</div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-center mt-8">
                  <button 
                    onClick={() => {
                      // Construct the new spell slots based on the target level progression
                      const updatedSpellSlots = { ...character.spell_slots };
                      if (targetSpellcasting) {
                        for (let i = 1; i <= 9; i++) {
                          const slotKey = `spell_slots_level_${i}`;
                          const maxSlots = targetSpellcasting[slotKey];
                          if (maxSlots > 0) {
                            updatedSpellSlots[i.toString()] = {
                              max: maxSlots,
                              used: updatedSpellSlots[i.toString()]?.used || 0
                            };
                          }
                        }
                      }

                      onComplete({
                        level: targetLevel,
                        hp_max: newHpMax!,
                        hp_current: newHpMax!,
                        ability_scores: asiStats,
                        spell_slots: updatedSpellSlots
                      });
                    }} 
                    className="btn btn--primary btn--lg"
                    style={{ padding: '16px 48px', fontSize: '1.2rem', boxShadow: 'var(--shadow-glow)' }}
                  >
                    Confirm Level Up
                  </button>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}
