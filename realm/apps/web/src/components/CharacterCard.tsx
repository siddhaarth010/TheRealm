import React, { useEffect, useState } from 'react';
import { AbilityScores } from '@realm/shared';
import { User } from 'lucide-react';

export interface CharacterCardProps {
  name: string;
  race: string;
  className: string;
  hp: number;
  ac: number;
  portraitEmoji: string;
  stats: AbilityScores;
  traits: string[];
  isRevealing?: boolean;
}

export function CharacterCard({
  name,
  race,
  className,
  hp,
  ac,
  portraitEmoji,
  stats,
  traits,
  isRevealing = false,
}: CharacterCardProps) {
  const [animateDraw, setAnimateDraw] = useState(false);

  useEffect(() => {
    if (isRevealing) {
      // Trigger the SVG stroke animation slightly after the card scales in
      const timer = setTimeout(() => {
        setAnimateDraw(true);
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setAnimateDraw(true);
      return undefined;
    }
  }, [isRevealing]);

  return (
    <div 
      className={`relative flex flex-col texture-parchment ${isRevealing ? 'animate-reveal' : ''}`}
      style={{
        width: '100%',
        maxWidth: '360px',
        aspectRatio: '2/3',
        background: 'var(--color-bg-base)',
        boxShadow: 'var(--shadow-xl)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        margin: '0 auto',
        transformOrigin: 'center center',
      }}
    >
      <div className="card-worn-edges" />

      {/* --- Ornate SVG Frame --- */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 10 }}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 360 540"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="frameGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-accent-600)" />
            <stop offset="50%" stopColor="var(--color-accent-400)" />
            <stop offset="100%" stopColor="var(--color-accent-700)" />
          </linearGradient>
        </defs>

        <g 
          style={{ 
            strokeDasharray: animateDraw ? '1000' : '0, 1000',
            strokeDashoffset: animateDraw ? '0' : '1000',
            transition: 'stroke-dasharray var(--transition-slow), stroke-dashoffset var(--transition-slow)' 
          }}
        >
          {/* Inner Border */}
          <rect
            x="16" y="16" width="328" height="508"
            fill="none" stroke="url(#frameGradient)" strokeWidth="1" opacity="0.6"
          />
          {/* Outer Border */}
          <rect
            x="20" y="20" width="320" height="500"
            fill="none" stroke="var(--color-accent-700)" strokeWidth="2" opacity="0.8"
          />
          
          {/* Top Left Flourish */}
          <path d="M 20 50 Q 20 20 50 20" fill="none" stroke="var(--color-accent-400)" strokeWidth="2" />
          <path d="M 16 54 Q 16 16 54 16" fill="none" stroke="url(#frameGradient)" strokeWidth="1" />
          
          {/* Top Right Flourish */}
          <path d="M 340 50 Q 340 20 310 20" fill="none" stroke="var(--color-accent-400)" strokeWidth="2" />
          <path d="M 344 54 Q 344 16 306 16" fill="none" stroke="url(#frameGradient)" strokeWidth="1" />
          
          {/* Bottom Left Flourish */}
          <path d="M 20 490 Q 20 520 50 520" fill="none" stroke="var(--color-accent-400)" strokeWidth="2" />
          <path d="M 16 486 Q 16 524 54 524" fill="none" stroke="url(#frameGradient)" strokeWidth="1" />
          
          {/* Bottom Right Flourish */}
          <path d="M 340 490 Q 340 520 310 520" fill="none" stroke="var(--color-accent-400)" strokeWidth="2" />
          <path d="M 344 486 Q 344 524 306 524" fill="none" stroke="url(#frameGradient)" strokeWidth="1" />
          
          {/* Top Center Diamond */}
          <polygon points="180 16, 184 20, 180 24, 176 20" fill="var(--color-accent-400)" />
          {/* Bottom Center Diamond */}
          <polygon points="180 524, 184 520, 180 516, 176 520" fill="var(--color-accent-400)" />
        </g>
      </svg>

      {/* --- Card Content --- */}
      <div 
        className="relative flex flex-col h-full w-full"
        style={{ 
          padding: 'var(--space-8)', 
          zIndex: 20, 
          opacity: animateDraw ? 1 : 0, 
          transition: 'opacity var(--transition-slow)' 
        }}
      >
        <div className="flex-1 flex flex-col items-center justify-start mt-4">
          <div 
            className="flex items-center justify-center mb-6" 
            style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: 'var(--radius-full)', 
              background: 'var(--color-bg-deep)', 
              border: '2px solid var(--color-accent-700)',
              boxShadow: '0 0 20px hsla(36, 84%, 52%, 0.15) inset'
            }}
          >
            <span className="flex items-center justify-center">{portraitEmoji || <User size={40} />}</span>
          </div>

          <h2 className="text-center" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', color: 'var(--color-text-primary)', marginBottom: 'var(--space-1)', lineHeight: 1.1 }}>
            {name || 'Unknown Hero'}
          </h2>
          <p className="text-center" style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--text-sm)', color: 'var(--color-accent-300)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {race} {className}
          </p>
        </div>

        <div className="flex-none mb-6">
          <div className="flex justify-between items-center px-4" style={{ fontFamily: '"Space Mono", monospace' }}>
            <div className="flex flex-col items-center">
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>HP</span>
              <span style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-success)', fontWeight: 'bold' }}>{hp || '--'}</span>
            </div>
            <div style={{ width: '1px', height: '32px', background: 'var(--color-border)' }}></div>
            <div className="flex flex-col items-center">
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>AC</span>
              <span style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-text-primary)', fontWeight: 'bold' }}>{ac || '--'}</span>
            </div>
            <div style={{ width: '1px', height: '32px', background: 'var(--color-border)' }}></div>
            <div className="flex flex-col items-center">
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>Speed</span>
              <span style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-primary)', fontWeight: 'bold', paddingTop: '4px' }}>30ft</span>
            </div>
          </div>
        </div>

        <div className="flex-none grid grid-cols-3 gap-2 mb-6" style={{ fontFamily: '"Space Mono", monospace' }}>
          {(['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'] as const).map((attr) => (
            <div key={attr} className="flex flex-col items-center" style={{ padding: 'var(--space-2)', background: 'var(--color-bg-deep)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: '10px', color: 'var(--color-text-tertiary)' }}>{attr}</span>
              <span style={{ fontSize: 'var(--text-base)', color: 'var(--color-text-primary)', fontWeight: '500' }}>{stats[attr as keyof AbilityScores] || 10}</span>
            </div>
          ))}
        </div>

        <div className="flex-1 flex flex-col gap-2">
          {traits.length > 0 ? traits.map((trait, i) => (
            <div key={i} className="text-center" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
              "{trait}"
            </div>
          )) : (
            <div className="text-center" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)' }}>
              Awaiting destiny...
            </div>
          )}
        </div>
      </div>
      
      {/* Reveal animation CSS injection */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scaleFadeIn {
          0% { transform: scale(0.9) translateY(20px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        .animate-reveal {
          animation: scaleFadeIn var(--duration-story) var(--ease-enter) forwards;
        }
      `}} />
    </div>
  );
}
