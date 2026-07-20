import React from 'react';
import { X } from 'lucide-react';
import { HomebrewMonster, HomebrewItem, HomebrewSpell } from '@realm/shared';

interface EntityDetailModalProps {
  entity: HomebrewMonster | HomebrewItem | HomebrewSpell;
  type: 'monster' | 'item' | 'spell';
  source: 'custom' | 'srd';
  onClose: () => void;
  onClone?: (entity: any, type: string) => void;
}

export function EntityDetailModal({ entity, type, source, onClose, onClone }: EntityDetailModalProps) {
  const isMonster = (e: any): e is HomebrewMonster => type === 'monster';
  const isItem = (e: any): e is HomebrewItem => type === 'item';
  const isSpell = (e: any): e is HomebrewSpell => type === 'spell';

  const renderMonster = (m: HomebrewMonster) => (
    <div className="flex flex-col gap-4">
      <div className="border-b-2 border-[var(--color-danger)] pb-2 mb-2">
        <h2 className="text-3xl font-serif font-bold text-[var(--color-danger)]">{m.name}</h2>
        <div className="text-sm italic text-[var(--color-text-secondary)]">{m.size} {m.type}, {m.alignment}</div>
      </div>
      
      <div className="flex flex-col gap-1 text-[var(--color-danger)]">
        <div><strong>Armor Class</strong> <span className="text-[var(--color-text-primary)]">{m.ac}</span></div>
        <div><strong>Hit Points</strong> <span className="text-[var(--color-text-primary)]">{m.hp}</span></div>
        <div><strong>Speed</strong> <span className="text-[var(--color-text-primary)]">{m.speed}</span></div>
      </div>
      
      <div className="h-px bg-[var(--color-danger)] my-2 opacity-50"></div>
      
      <div className="grid grid-cols-6 text-center text-[var(--color-danger)]">
        {Object.entries(m.abilityScores).map(([stat, val]) => (
          <div key={stat}>
            <div className="font-bold text-sm">{stat}</div>
            <div className="text-[var(--color-text-primary)]">{val} ({(val - 10) >= 0 ? '+' : ''}{Math.floor((val - 10) / 2)})</div>
          </div>
        ))}
      </div>
      
      <div className="h-px bg-[var(--color-danger)] my-2 opacity-50"></div>
      
      <div className="text-[var(--color-danger)]">
        <div><strong>Challenge</strong> <span className="text-[var(--color-text-primary)]">{m.cr}</span></div>
      </div>
      
      <div className="h-px bg-[var(--color-danger)] my-2 opacity-50"></div>
      
      {m.traits && m.traits.length > 0 && (
        <div className="flex flex-col gap-3">
          {m.traits.map((t, i) => (
            <div key={i} className="text-sm">
              <strong className="text-[var(--color-text-primary)] italic">{t.name}.</strong> <span className="text-[var(--color-text-secondary)]">{t.description || t.mechanics_text}</span>
            </div>
          ))}
        </div>
      )}
      
      {m.actions && m.actions.length > 0 && (
        <div className="flex flex-col gap-3 mt-4">
          <h3 className="text-xl font-serif text-[var(--color-danger)] border-b border-[var(--color-danger)] pb-1 mb-2">Actions</h3>
          {m.actions.map((a, i) => (
            <div key={i} className="text-sm">
              <strong className="text-[var(--color-text-primary)] italic">{a.name}.</strong> <span className="text-[var(--color-text-secondary)]">{a.description || a.mechanics_text}</span>
              {a.attackBonus !== undefined && a.attackBonus > 0 && <span className="ml-1 font-bold text-[var(--color-accent-300)]">+{a.attackBonus} to hit.</span>}
              {a.damage && <span className="ml-1 text-[var(--color-danger)]">Hit: {a.damage} damage.</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderItem = (i: HomebrewItem) => (
    <div className="flex flex-col gap-4">
      <div className="border-b-2 border-[var(--color-accent-400)] pb-2 mb-2">
        <h2 className="text-3xl font-serif font-bold text-[var(--color-accent-400)]">{i.name}</h2>
        <div className="text-sm italic text-[var(--color-text-secondary)] capitalize">
          {i.type}, {i.rarity.replace('_', ' ')} {i.requires_attunement ? '(requires attunement)' : ''}
        </div>
      </div>
      
      {i.flavor_text && (
        <div className="italic text-[var(--color-text-secondary)] bg-[var(--color-bg-deep)] p-4 border-l-4 border-[var(--color-accent-300)] rounded">
          {i.flavor_text}
        </div>
      )}
      
      <div className="text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap mt-4">
        {i.mechanics_text}
      </div>
    </div>
  );

  const renderSpell = (s: HomebrewSpell) => (
    <div className="flex flex-col gap-4">
      <div className="border-b-2 border-[var(--color-sapphire)] pb-2 mb-2">
        <h2 className="text-3xl font-serif font-bold text-[var(--color-sapphire)]">{s.name}</h2>
        <div className="text-sm italic text-[var(--color-text-secondary)]">
          {s.level === 0 ? `${s.school} cantrip` : `${s.level} level ${s.school}`}
        </div>
      </div>
      
      <div className="flex flex-col gap-1 text-[var(--color-text-primary)] bg-[var(--color-bg-deep)] p-4 rounded border border-[var(--color-border)]">
        <div><strong className="text-[var(--color-sapphire)]">Casting Time:</strong> {s.casting_time}</div>
        <div><strong className="text-[var(--color-sapphire)]">Range:</strong> {s.range}</div>
        <div><strong className="text-[var(--color-sapphire)]">Components:</strong> {s.components || 'V, S'}</div>
        <div><strong className="text-[var(--color-sapphire)]">Duration:</strong> {s.duration || 'Instantaneous'}</div>
      </div>
      
      <div className="text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap mt-4">
        {s.description || s.mechanics_text}
      </div>
      
      {s.classes && s.classes.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[var(--color-border)] text-sm text-[var(--color-text-secondary)]">
          <strong>Classes:</strong> {s.classes.join(', ')}
        </div>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" style={{ zIndex: 'var(--z-modal)' }} onClick={onClose}>
      <div className="glass-panel border border-[var(--color-border)] rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-fadeInUp shadow-2xl relative" onClick={e => e.stopPropagation()}>
        
        <button onClick={onClose} className="absolute top-4 right-4 text-[var(--color-text-secondary)] hover:text-white bg-black/40 rounded-full w-8 h-8 flex items-center justify-center transition-colors">
          <X size={16} />
        </button>

        <div className="p-8 overflow-y-auto texture-linen rounded-t-xl flex-1 min-h-0">
          {isMonster(entity) && renderMonster(entity)}
          {isItem(entity) && renderItem(entity)}
          {isSpell(entity) && renderSpell(entity)}
        </div>
        
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-bg-deep)] rounded-b-xl flex justify-between items-center">
          <div className="text-xs text-[var(--color-text-tertiary)] uppercase tracking-widest font-bold">
            {source === 'srd' ? 'SRD Compendium' : 'Custom Homebrew'}
          </div>
          <div className="flex gap-3">
            <button className="btn btn--secondary" onClick={onClose}>Close</button>
            {source === 'srd' && onClone && (
              <button 
                className="btn btn--primary" 
                onClick={() => {
                  onClone(entity, type);
                  onClose();
                }}
              >
                Clone to Custom
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
