'use client';

import React, { useEffect, useRef, useState } from 'react';
import DiceBox from '@3d-dice/dice-box';

interface DiceOverlay3DProps {
  isOpen: boolean;
  onClose: () => void;
  presetContext?: string;
  presetModifier?: number;
}

export default function DiceOverlay3D({ isOpen, onClose, presetContext = '', presetModifier = 0 }: DiceOverlay3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const diceBoxRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [modifier, setModifier] = useState(presetModifier);
  const [context, setContext] = useState(presetContext);
  const [rollResult, setRollResult] = useState<any>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [selectedDie, setSelectedDie] = useState('d20');

  useEffect(() => {
    setModifier(presetModifier);
    setContext(presetContext);
  }, [presetContext, presetModifier]);

  useEffect(() => {
    if (!isOpen) return;

    if (!diceBoxRef.current && containerRef.current) {
      diceBoxRef.current = new DiceBox(containerRef.current, {
        assetPath: 'https://unpkg.com/@3d-dice/dice-box@1.1.3/dist/assets/',
        theme: 'default',
        themeColor: '#e11d48',
        scale: 6,
      });
      
      diceBoxRef.current.init().then(() => {
        setIsReady(true);
      });

      diceBoxRef.current.onRollComplete = (results: any) => {
        let rawTotal = 0;
        let rolls = [];
        if (Array.isArray(results)) {
          // Some versions return array of groups
          const group = results[0];
          if (group && group.rolls) {
            rawTotal = group.value;
            rolls = group.rolls;
          } else {
             rawTotal = results.reduce((acc: number, val: any) => acc + val.value, 0);
             rolls = results;
          }
        }
        
        setRollResult({
          total: rawTotal,
          rolls: rolls
        });
        setIsRolling(false);
      };
    }
  }, [isOpen]);

  const handleClose = () => {
    if (diceBoxRef.current) {
      diceBoxRef.current.clear();
    }
    setRollResult(null);
    onClose();
  };

  const rollDice = () => {
    if (!diceBoxRef.current || !isReady) return;
    setIsRolling(true);
    setRollResult(null);
    diceBoxRef.current.roll(`1${selectedDie}`);
  };

  if (!isOpen) return null;

  const isCrit = selectedDie === 'd20' && rollResult && rollResult.total === 20;
  const isFumble = selectedDie === 'd20' && rollResult && rollResult.total === 1;
  const finalTotal = rollResult ? rollResult.total + modifier : null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center animate-fadeIn"
      style={{ background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(4px)' }}
    >
      {/* The 3D Canvas Container */}
      <div 
        ref={containerRef} 
        className="absolute inset-0 pointer-events-none" 
        style={{ zIndex: 1 }}
      ></div>

      {/* UI Overlay */}
      <div 
        className="card texture-linen relative flex flex-col pointer-events-auto shadow-2xl"
        style={{ 
          width: '400px', 
          background: 'var(--color-bg-raised)', 
          zIndex: 10,
          border: isCrit ? '2px solid var(--color-accent-400)' : '1px solid var(--color-border)',
          boxShadow: isCrit ? '0 0 40px rgba(56, 189, 248, 0.4)' : '0 10px 25px rgba(0,0,0,0.5)',
          padding: 'var(--space-6)',
          marginTop: rollResult ? '200px' : '0', // Push down so it doesn't block the dice in the center
          transition: 'margin-top 0.3s ease-out'
        }}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ fontSize: 'var(--text-lg)', fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
            {context ? `Roll: ${context}` : '3D Dice Roller'}
          </h3>
          <button onClick={handleClose} className="text-gray-400 hover:text-white transition-colors">✕</button>
        </div>

        {!isReady ? (
          <div className="text-center p-8 text-gray-400">Loading 3D Physics Engine...</div>
        ) : (
          <>
            {/* Dice Selector */}
            <div className="flex gap-2 mb-4">
              {['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'].map(die => (
                <button
                  key={die}
                  onClick={() => { setSelectedDie(die); if (diceBoxRef.current) diceBoxRef.current.clear(); setRollResult(null); }}
                  className={`flex-1 py-2 rounded font-bold text-sm transition-colors ${selectedDie === die ? 'bg-sky-500 text-slate-900' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                >
                  {die}
                </button>
              ))}
            </div>

            {/* Modifier */}
            <div className="flex items-center justify-center gap-4 mb-6 bg-slate-900/50 p-3 rounded-lg border border-slate-700">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-bold">Modifier</span>
              <button onClick={() => setModifier(m => m - 1)} className="w-8 h-8 rounded-full bg-slate-700 hover:bg-slate-600 font-bold flex items-center justify-center">−</button>
              <span className="text-xl font-bold w-12 text-center text-white">
                {modifier === 0 ? '±0' : modifier > 0 ? `+${modifier}` : modifier}
              </span>
              <button onClick={() => setModifier(m => m + 1)} className="w-8 h-8 rounded-full bg-slate-700 hover:bg-slate-600 font-bold flex items-center justify-center">+</button>
            </div>

            {/* Roll Button */}
            {!rollResult && !isRolling && (
              <button
                onClick={rollDice}
                className="w-full py-4 rounded-lg font-bold text-lg transition-transform hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #0ea5e9, #0284c7)', color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
              >
                ROLL {selectedDie.toUpperCase()}
              </button>
            )}

            {isRolling && (
              <div className="text-center py-4 text-sky-400 font-bold animate-pulse">
                Physics simulation running...
              </div>
            )}

            {/* Result Display */}
            {rollResult && (
              <div className="text-center py-4 animate-fadeInUp">
                <div 
                  className="font-display font-black leading-none" 
                  style={{ 
                    fontSize: '4rem', 
                    color: isCrit ? '#38bdf8' : isFumble ? '#ef4444' : 'white',
                    textShadow: isCrit ? '0 0 20px rgba(56, 189, 248, 0.5)' : 'none'
                  }}
                >
                  {finalTotal}
                </div>
                <div className="text-sm text-slate-400 mt-2 font-mono">
                  [ {rollResult.total} ] {modifier !== 0 ? (modifier > 0 ? `+ ${modifier}` : `- ${Math.abs(modifier)}`) : ''}
                </div>
                {isCrit && <div className="mt-2 text-sky-400 font-bold text-sm tracking-widest uppercase animate-pulse">Natural 20! Critical Success!</div>}
                {isFumble && <div className="mt-2 text-red-500 font-bold text-sm tracking-widest uppercase">Natural 1... Critical Failure</div>}
                
                <button
                  onClick={rollDice}
                  className="mt-6 w-full py-3 rounded-lg font-bold transition-colors bg-slate-800 hover:bg-slate-700 text-white"
                >
                  Roll Again
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
