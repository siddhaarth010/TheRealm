'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useRealmData } from '../../../../context/RealmDataContext';
import { useAuth } from '../../../../context/AuthContext';
import { Character, AbilityScores, SRD_RACES, SRD_CLASSES, SRD_PREGENS } from '@realm/shared';
import confetti from 'canvas-confetti';
import DiceRoller from '../../../../components/DiceRollerModal';
import { Sparkles, Sword } from 'lucide-react';
import { CharacterCard } from '../../../../components/CharacterCard';

interface QuizQuestion {
  id: number;
  text: string;
  options: {
    text: string;
    weights: { class: Record<string, number>; race: Record<string, number> };
  }[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    text: 'When danger strikes, what is your first instinct?',
    options: [
      {
        text: 'Draw a blade and charge in headfirst.',
        weights: { class: { Fighter: 3, Barbarian: 3, Rogue: 1 }, race: { 'Half-Orc': 2, Dwarf: 1, Human: 1 } }
      },
      {
        text: 'Keep distance and weave a magic spell.',
        weights: { class: { Wizard: 3, Sorcerer: 3, Cleric: 1 }, race: { Elf: 2, Gnome: 2, Tiefling: 1 } }
      }
    ]
  },
  {
    id: 2,
    text: 'Your party finds a locked vault. How do you open it?',
    options: [
      {
        text: 'Examine the lock mechanism to pick it silently.',
        weights: { class: { Rogue: 3, Bard: 2, Ranger: 1 }, race: { Halfling: 2, Gnome: 1, Elf: 1 } }
      },
      {
        text: 'Smash the door down with brute force.',
        weights: { class: { Barbarian: 3, Fighter: 2, Paladin: 1 }, race: { 'Half-Orc': 2, Dwarf: 2, Human: 1 } }
      }
    ]
  },
  {
    id: 3,
    text: 'A wounded merchant asks for aid. What do you do?',
    options: [
      {
        text: 'Pray to your deity to heal them instantly.',
        weights: { class: { Cleric: 3, Paladin: 3 }, race: { Dwarf: 2, 'Half-Elf': 1 } }
      },
      {
        text: 'Patch them up using herbs and first aid.',
        weights: { class: { Druid: 3, Ranger: 2, Monk: 1 }, race: { Elf: 2, Halfling: 1 } }
      }
    ]
  },
  {
    id: 4,
    text: 'You enter a mysterious dungeon chamber. What catches your eye?',
    options: [
      {
        text: 'Glowing ruins and ancient magical scrolls.',
        weights: { class: { Wizard: 3, Warlock: 2, Druid: 1 }, race: { Elf: 2, Gnome: 2, Tiefling: 1 } }
      },
      {
        text: 'Shiny chests and hidden pressure plates.',
        weights: { class: { Rogue: 3, Fighter: 1 }, race: { Dwarf: 2, Halfling: 2 } }
      }
    ]
  },
  {
    id: 5,
    text: 'A guard blocks your path. How do you handle it?',
    options: [
      {
        text: 'Sweet-talk or trick them into letting you pass.',
        weights: { class: { Bard: 3, Sorcerer: 2, Rogue: 1 }, race: { 'Half-Elf': 2, Tiefling: 2, Dragonborn: 1 } }
      },
      {
        text: 'Challenge their authority and demand passage.',
        weights: { class: { Paladin: 3, Fighter: 2, Barbarian: 1 }, race: { Dragonborn: 2, Dwarf: 1 } }
      }
    ]
  }
];

const FLAVOR_TRAITS = [
  'I charge in headfirst when danger strikes.',
  'I hang back and plan before taking action.',
  'Always carries snacks for the party.',
  'Easily distracted by shiny coins.',
  'Trusts the guidance of the gods.',
  'Believes violence is the last resort (but a good one).',
  'Sarcastic but fiercely loyal.',
  'Speaks in dramatic rhymes.'
];

export default function CreateCharacterPage() {
  const params = useParams();
  const router = useRouter();
  const { createCharacter } = useRealmData();
  const { user } = useAuth();

  const campaignId = params?.id as string;
  const [mode, setMode] = useState<'selection' | 'quiz' | 'revealing' | 'manual' | 'pregen'>('selection');

  // Quiz States
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [quizScores, setQuizScores] = useState<{ class: Record<string, number>; race: Record<string, number> }>({
    class: {},
    race: {}
  });

  // Character Sheet Form States
  const [name, setName] = useState('');
  const [selectedRace, setSelectedRace] = useState('Human');
  const [selectedClass, setSelectedClass] = useState('Fighter');
  const [selectedTraits, setSelectedTraits] = useState<string[]>([]);
  const [portraitEmoji, setPortraitEmoji] = useState('');

  // Manual Builder States
  const [stats, setStats] = useState<AbilityScores>({ STR: 15, DEX: 14, CON: 13, INT: 12, WIS: 10, CHA: 8 });
  const standardArray = [15, 14, 13, 12, 10, 8];
  
  const emojis = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  const handleStartQuiz = () => {
    setMode('quiz');
    setCurrentQuestionIdx(0);
    setQuizScores({ class: {}, race: {} });
  };

  const handleQuizAnswer = (optionIdx: number) => {
    const question = QUIZ_QUESTIONS[currentQuestionIdx];
    const option = question.options[optionIdx];

    const newClassScores = { ...quizScores.class };
    Object.entries(option.weights.class).forEach(([cls, wt]) => {
      newClassScores[cls] = (newClassScores[cls] || 0) + wt;
    });

    const newRaceScores = { ...quizScores.race };
    Object.entries(option.weights.race).forEach(([rc, wt]) => {
      newRaceScores[rc] = (newRaceScores[rc] || 0) + wt;
    });

    const nextIdx = currentQuestionIdx + 1;
    if (nextIdx < QUIZ_QUESTIONS.length) {
      setQuizScores({ class: newClassScores, race: newRaceScores });
      setCurrentQuestionIdx(nextIdx);
    } else {
      // Calculate winners
      let topClass = 'Fighter';
      let topClassScore = -1;
      Object.entries(newClassScores).forEach(([cls, score]) => {
        if (score > topClassScore) {
          topClassScore = score;
          topClass = cls;
        }
      });

      let topRace = 'Human';
      let topRaceScore = -1;
      Object.entries(newRaceScores).forEach(([rc, score]) => {
        if (score > topRaceScore) {
          topRaceScore = score;
          topRace = rc;
        }
      });

      setSelectedClass(topClass);
      setSelectedRace(topRace);
      
      // Auto-assign stats based on class for quiz result
      let baseStats: AbilityScores = { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 };
      if (['Fighter', 'Barbarian', 'Paladin'].includes(topClass)) {
        baseStats = { STR: 15, CON: 14, DEX: 13, CHA: 12, WIS: 10, INT: 8 };
      } else if (['Rogue', 'Ranger', 'Monk'].includes(topClass)) {
        baseStats = { DEX: 15, CON: 14, WIS: 13, INT: 12, STR: 10, CHA: 8 };
      } else if (['Wizard', 'Artificer'].includes(topClass)) {
        baseStats = { INT: 15, CON: 14, DEX: 13, WIS: 12, CHA: 10, STR: 8 };
      } else if (['Cleric', 'Druid'].includes(topClass)) {
        baseStats = { WIS: 15, CON: 14, STR: 13, DEX: 12, INT: 10, CHA: 8 };
      } else if (['Bard', 'Sorcerer', 'Warlock'].includes(topClass)) {
        baseStats = { CHA: 15, CON: 14, DEX: 13, WIS: 12, INT: 10, STR: 8 };
      }
      setStats(baseStats);

      // Begin reveal animation sequence
      setMode('revealing');
      
      setTimeout(() => {
        setMode('manual');
      }, 3500); // Wait for reveal to finish before sliding in the final form
    }
  };

  const toggleTrait = (trait: string) => {
    if (selectedTraits.includes(trait)) {
      setSelectedTraits(prev => prev.filter(t => t !== trait));
    } else if (selectedTraits.length < 3) {
      setSelectedTraits(prev => [...prev, trait]);
    }
  };

  const getDerivedStats = () => {
    const conMod = Math.floor((stats.CON - 10) / 2);
    let hitDie = 8;
    if (selectedClass === 'Barbarian') hitDie = 12;
    if (['Fighter', 'Paladin', 'Ranger'].includes(selectedClass)) hitDie = 10;
    if (['Wizard', 'Sorcerer'].includes(selectedClass)) hitDie = 6;
    const maxHp = hitDie + conMod;

    let acVal = 10 + Math.floor((stats.DEX - 10) / 2);
    if (selectedClass === 'Fighter' || selectedClass === 'Paladin') acVal = 16;
    if (selectedClass === 'Ranger' || selectedClass === 'Cleric') acVal = 14;

    return { hp: maxHp, ac: acVal };
  };

  const handleSaveCharacter = () => {
    if (!name.trim()) return;
    const { hp, ac } = getDerivedStats();

    const newChar: Partial<Character> = {
      name: name.trim(),
      race: selectedRace,
      class: selectedClass,
      hp_current: hp,
      hp_max: hp,
      ac: ac,
      ability_scores: stats,
      traits: selectedTraits.length > 0 ? selectedTraits : ['Loyal adventurer'],
      portrait_url: portraitEmoji,
      inventory: []
    };

    createCharacter(campaignId, newChar);
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#D4952A', '#F0E8D8', '#17130E']
    });

    router.push(`/campaigns/${campaignId}`);
  };

  const derived = getDerivedStats();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-6)',
      position: 'relative',
      overflow: 'hidden'
    }} className="texture-grain">

      {/* --- SELECTION MODE --- */}
      {mode === 'selection' && (
        <div className="card animate-fadeInUp" style={{ width: '100%', maxWidth: '800px', border: '1px solid var(--color-border)', position: 'relative', zIndex: 10 }}>
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <button onClick={() => router.back()} className="btn btn--ghost btn--sm" style={{ paddingLeft: 0 }}>
              ← Return to Campaign Hub
            </button>
          </div>
          <div className="text-center flex flex-col gap-4 mb-8">
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)' }}>
              A New Hero Approaches
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: '440px', margin: '0 auto' }}>
              How would you like to build your character?
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div onClick={handleStartQuiz} className="card card--glass hover-glow cursor-pointer" style={{ padding: 'var(--space-8)' }}>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="mb-4 text-accent-400"><Sparkles size={48} className="mx-auto" /></div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)' }}>Guided Creation</h3>
                <span className="badge badge--accent">10 Min • Recommended</span>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>
                  Take a 5-question personality quiz. We'll build the perfect class and stat array for you. Zero rules knowledge required.
                </p>
              </div>
            </div>

            <div onClick={() => setMode('manual')} className="card card--glass hover-glow cursor-pointer" style={{ padding: 'var(--space-8)' }}>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="mb-4 text-accent-400"><Sword size={48} className="mx-auto" /></div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)' }}>Manual Builder</h3>
                <span className="badge badge--homebrew">Advanced</span>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>
                  Select exactly what you want. Allocate your Standard Array stats and pick your starting gear manually.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ASYMMETRICAL LAYOUT: QUIZ & REVEAL --- */}
      {mode !== 'selection' && (
        <div style={{ width: '100%', maxWidth: 'var(--max-width)', display: 'flex', height: '80vh', gap: 'var(--space-8)', position: 'relative', zIndex: 10 }}>
          
          {/* Left Pane: Controls / Quiz / Form */}
          <div 
            style={{
              flex: '1',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              opacity: mode === 'revealing' ? 0 : 1,
              transform: mode === 'revealing' ? 'translateX(-40px)' : 'translateX(0)',
              transition: 'opacity var(--transition-slow), transform var(--transition-slow)',
              pointerEvents: mode === 'revealing' ? 'none' : 'auto'
            }}
          >
            {mode === 'quiz' && (
              <div className="animate-fadeIn">
                <div className="flex items-center gap-3" style={{ marginBottom: 'var(--space-6)' }}>
                  <button onClick={() => setMode('selection')} className="btn btn--ghost btn--icon" aria-label="Back">←</button>
                  <span className="badge badge--accent">Question {currentQuestionIdx + 1} of 5</span>
                </div>
                
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', marginBottom: 'var(--space-8)', lineHeight: 1.2 }}>
                  {QUIZ_QUESTIONS[currentQuestionIdx].text}
                </h2>

                <div className="flex flex-col gap-4">
                  {QUIZ_QUESTIONS[currentQuestionIdx].options.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuizAnswer(idx)}
                      className="card hover-glow"
                      style={{ 
                        padding: 'var(--space-5)', 
                        textAlign: 'left', 
                        background: 'var(--color-bg-raised)',
                        border: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        transition: 'var(--transition-fast)'
                      }}
                    >
                      <span style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-primary)' }}>{opt.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'manual' && (
              <div className="card animate-slideInLeft" style={{ maxHeight: '100%', overflowY: 'auto', padding: 'var(--space-6)' }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-6)' }}>
                  {name ? 'Looking good.' : 'Name your hero.'}
                </h2>

                <div className="flex flex-col gap-5">
                  <div>
                    <label className="label">Hero Name</label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Eldor Starweaver"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Race</label>
                      <select className="input" value={selectedRace} onChange={(e) => setSelectedRace(e.target.value)}>
                        {SRD_RACES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Class</label>
                      <select className="input" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                        {SRD_CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="label">Personality Quirks (Up to 3)</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {FLAVOR_TRAITS.map((trait) => (
                        <button
                          key={trait}
                          onClick={() => toggleTrait(trait)}
                          className={`btn btn--sm ${selectedTraits.includes(trait) ? 'btn--primary' : 'btn--secondary'}`}
                          style={{ textTransform: 'none' }}
                        >
                          {trait}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop: 'var(--space-4)' }}>
                    <button
                      onClick={handleSaveCharacter}
                      disabled={!name.trim()}
                      className="btn btn--primary btn--lg w-full"
                    >
                      Enter the Realm
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Pane: Card Display */}
          <div 
            style={{
              flex: '1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              opacity: mode === 'quiz' ? 0.3 : 1,
              filter: mode === 'quiz' ? 'blur(4px)' : 'none',
              transition: 'opacity var(--transition-slow), filter var(--transition-slow)'
            }}
          >
            {/* Ambient pulse effect during reveal */}
            {(mode === 'revealing' || mode === 'manual') && (
              <div 
                className="absolute inset-0" 
                style={{
                  background: 'radial-gradient(circle at center, hsla(36, 84%, 52%, 0.15) 0%, transparent 60%)',
                  animation: mode === 'revealing' ? 'pulse 2s ease-in-out' : 'none',
                  zIndex: 0
                }}
              />
            )}

            {(mode === 'revealing' || mode === 'manual') ? (
              <div style={{ position: 'relative', zIndex: 10, width: '100%' }}>
                <CharacterCard 
                  name={name || 'Unknown'}
                  race={selectedRace}
                  className={selectedClass}
                  hp={derived.hp}
                  ac={derived.ac}
                  portraitEmoji={portraitEmoji}
                  stats={stats}
                  traits={selectedTraits}
                  isRevealing={mode === 'revealing'}
                />
              </div>
            ) : (
              // Empty placeholder for quiz mode
              <div 
                style={{
                  width: '360px',
                  aspectRatio: '2/3',
                  border: '2px dashed var(--color-border)',
                  borderRadius: 'var(--radius-xl)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-text-tertiary)',
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-lg)'
                }}
              >
                Awaiting Destiny...
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
