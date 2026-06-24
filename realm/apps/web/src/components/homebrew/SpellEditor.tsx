import React, { useState } from 'react';
import { HomebrewSpell, SpellSchool } from '@realm/shared';

interface SpellEditorProps {
  initialData?: HomebrewSpell;
  onSave: (spell: HomebrewSpell) => void;
  onCancel: () => void;
}

export default function SpellEditor({ initialData, onSave, onCancel }: SpellEditorProps) {
  const [spell, setSpell] = useState<HomebrewSpell>(initialData || {
    id: `hb_spell_${Date.now()}`,
    name: '',
    level: 1,
    school: 'Evocation',
    casting_time: '1 action',
    range: '60 feet',
    components: 'V, S',
    duration: '',
    flavor_text: '',
    mechanics_text: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSpell(prev => ({ 
      ...prev, 
      [name]: name === 'level' ? parseInt(value) || 0 : value 
    }));
  };

  return (
    <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg p-6 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold mb-4">{initialData ? 'Edit Spell' : 'Create Custom Spell'}</h2>
      
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="col-span-2">
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">NAME</label>
          <input className="input w-full" name="name" value={spell.name} onChange={handleChange} placeholder="Fireball" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">LEVEL</label>
          <select className="input w-full" name="level" value={spell.level} onChange={handleChange}>
            <option value={0}>Cantrip</option>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => <option key={l} value={l}>Level {l}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">SCHOOL</label>
          <select className="input w-full" name="school" value={spell.school} onChange={handleChange}>
            {['Abjuration', 'Conjuration', 'Divination', 'Enchantment', 'Evocation', 'Illusion', 'Necromancy', 'Transmutation'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">CASTING TIME</label>
          <input className="input w-full" name="casting_time" value={spell.casting_time} onChange={handleChange} placeholder="1 action" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">RANGE</label>
          <input className="input w-full" name="range" value={spell.range} onChange={handleChange} placeholder="150 feet" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">COMPONENTS</label>
          <input className="input w-full" name="components" value={spell.components} onChange={handleChange} placeholder="V, S, M (a ball of bat guano)" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">DURATION</label>
          <input className="input w-full" name="duration" value={spell.duration} onChange={handleChange} placeholder="Instantaneous" />
        </div>
      </div>

      <div className="form-group col-span-full mb-4">
        <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">FLAVOR TEXT</label>
        <textarea className="input w-full h-24 resize-none" name="flavor_text" value={spell.flavor_text || ''} onChange={handleChange} placeholder="A brief narrative description..." />
      </div>
      <div className="form-group col-span-full mb-6">
        <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">MECHANICS TEXT</label>
        <textarea className="input w-full h-32 resize-none" name="mechanics_text" value={spell.mechanics_text || ''} onChange={handleChange} placeholder="A bright streak flashes from your pointing finger..." />
      </div>

      <div className="flex gap-3 justify-end">
        <button className="btn btn--secondary" onClick={onCancel}>Cancel</button>
        <button className="btn btn--primary" onClick={() => onSave(spell)}>Save Spell</button>
      </div>
    </div>
  );
}
