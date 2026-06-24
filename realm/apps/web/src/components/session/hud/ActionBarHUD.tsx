import React from 'react';
import { Character, MonsterStatBlock } from '@realm/shared';

interface ActionBarHUDProps {
  // If player, we pass their character. If DM and they selected a token, we pass the character/monster.
  character?: Character;
  monster?: MonsterStatBlock & { id?: string, hp_current?: number, hp_max?: number };
  onActionClick: (actionName: string, type: 'attack' | 'spell' | 'action', level?: string) => void;
}

export default function ActionBarHUD({ character, monster, onActionClick }: ActionBarHUDProps) {
  if (!character && !monster) return null;

  const renderCharacterActions = (c: Character) => {
    const equippedItems = c.inventory.filter(i => i.equipped);
    const spellLevels = Object.keys(c.spell_slots || {}).sort();

    return (
      <>
        {/* Basic Actions */}
        <div className="flex gap-2 items-center px-4 border-r border-[var(--color-border)]">
          <button 
            onClick={() => onActionClick('Dash', 'action')}
            className="w-12 h-12 bg-[var(--color-bg-deep)] border-2 border-[var(--color-border)] rounded-full hover:border-[var(--color-accent-400)] transition-colors text-xl shadow-md"
            title="Dash"
          >
            🏃
          </button>
          <button 
            onClick={() => onActionClick('Disengage', 'action')}
            className="w-12 h-12 bg-[var(--color-bg-deep)] border-2 border-[var(--color-border)] rounded-full hover:border-[var(--color-accent-400)] transition-colors text-xl shadow-md"
            title="Disengage"
          >
            🛡️
          </button>
        </div>

        {/* Weapons / Attacks */}
        <div className="flex gap-2 items-center px-4 border-r border-[var(--color-border)]">
          {equippedItems.map(item => (
            <button
              key={item.id}
              onClick={() => onActionClick(item.name, 'attack')}
              className="group relative w-12 h-12 bg-gradient-to-br from-[var(--color-bg-deep)] to-[var(--color-bg-deepest)] border-2 border-[var(--color-text-secondary)] rounded-md hover:border-[var(--color-warning)] transition-colors flex items-center justify-center text-2xl shadow-md"
              title={item.name}
            >
              ⚔️
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity">
                {item.name}
              </div>
            </button>
          ))}
          {equippedItems.length === 0 && (
            <button
              onClick={() => onActionClick('Unarmed Strike', 'attack')}
              className="w-12 h-12 bg-gradient-to-br from-[var(--color-bg-deep)] to-[var(--color-bg-deepest)] border-2 border-[var(--color-text-secondary)] rounded-md hover:border-[var(--color-warning)] transition-colors flex items-center justify-center text-2xl shadow-md"
              title="Unarmed Strike"
            >
              👊
            </button>
          )}
        </div>

        {/* Spells */}
        {spellLevels.length > 0 && (
          <div className="flex gap-2 items-center px-4">
            {spellLevels.map(level => {
              const slot = c.spell_slots[level];
              const isOutOfSlots = slot.used >= slot.max;
              return (
                <button
                  key={level}
                  onClick={() => !isOutOfSlots && onActionClick(`Cast Level ${level} Spell`, 'spell', level)}
                  disabled={isOutOfSlots}
                  className={`group relative w-12 h-12 border-2 rounded-md flex items-center justify-center text-xl shadow-md transition-all
                    ${isOutOfSlots 
                      ? 'bg-gray-800 border-gray-600 opacity-50 cursor-not-allowed grayscale' 
                      : 'bg-gradient-to-br from-blue-900 to-indigo-950 border-blue-400 hover:border-blue-300'
                    }`}
                >
                  ✨
                  <div className="absolute -bottom-2 -right-2 bg-black text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-gray-600">
                    {slot.max - slot.used}
                  </div>
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-10">
                    Level {level} Spell ({slot.max - slot.used} left)
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </>
    );
  };

  const renderMonsterActions = (m: MonsterStatBlock) => {
    return (
      <>
        <div className="flex gap-2 items-center px-4">
          {m.actions.map((action, idx) => (
            <button
              key={idx}
              onClick={() => onActionClick(action.name, 'attack')}
              className="group relative w-12 h-12 bg-[var(--color-danger)]/20 border-2 border-[var(--color-danger)] rounded-md hover:bg-[var(--color-danger)]/40 transition-colors flex items-center justify-center text-xl shadow-md"
            >
              🩸
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity z-10">
                {action.name}
              </div>
            </button>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center bg-[var(--color-bg-surface)]/95 backdrop-blur-md border border-[var(--color-border)] p-3 rounded-2xl shadow-2xl z-[1000] pointer-events-auto">
      {/* Entity Info Box */}
      <div className="flex flex-col justify-center px-4 min-w-[120px]">
        <div className="font-bold text-[var(--color-text-primary)] whitespace-nowrap">
          {character ? character.name : monster?.name}
        </div>
        <div className="text-[var(--text-xs)] text-[var(--color-text-secondary)] uppercase tracking-wider">
          {character ? `Level ${character.level} ${character.class}` : monster?.type}
        </div>
      </div>

      <div className="w-px h-10 bg-[var(--color-border)] mx-2"></div>

      {character ? renderCharacterActions(character) : monster ? renderMonsterActions(monster) : null}
    </div>
  );
}
