import React, { useState } from 'react';
import { HomebrewItem, ItemType, Rarity } from '@realm/shared';

interface ItemEditorProps {
  initialData?: HomebrewItem;
  onSave: (item: HomebrewItem) => void;
  onCancel: () => void;
}

export default function ItemEditor({ initialData, onSave, onCancel }: ItemEditorProps) {
  const [item, setItem] = useState<HomebrewItem>(initialData || {
    id: `hb_item_${Date.now()}`,
    name: '',
    type: 'wondrous',
    rarity: 'uncommon',
    flavor_text: '',
    mechanics_text: '',
    requires_attunement: false,
    effect: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setItem(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  return (
    <div className="bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg p-6 max-w-2xl mx-auto">
      <h2 className="text-xl font-bold mb-4">{initialData ? 'Edit Item' : 'Create Custom Item'}</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">NAME</label>
          <input className="input w-full" name="name" value={item.name} onChange={handleChange} placeholder="Cloak of Billowing" />
        </div>
        <div className="flex items-center mt-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" name="requires_attunement" checked={item.requires_attunement} onChange={handleChange} className="w-4 h-4" />
            <span className="text-sm font-bold text-[var(--color-text-secondary)]">REQUIRES ATTUNEMENT</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">TYPE</label>
          <select className="input w-full" name="type" value={item.type} onChange={handleChange}>
            {['weapon', 'armor', 'potion', 'wondrous', 'scroll', 'ring', 'wand', 'staff', 'other'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">RARITY</label>
          <select className="input w-full" name="rarity" value={item.rarity} onChange={handleChange}>
            {['common', 'uncommon', 'rare', 'very_rare', 'legendary', 'artifact'].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      <div className="form-group col-span-full">
        <label>Flavor Text</label>
        <textarea className="input w-full h-16 resize-none" name="flavor_text" value={item.flavor_text || ''} onChange={handleChange} placeholder="A dramatic cloak that always catches the wind..." />
      </div>
      <div className="form-group col-span-full">
        <label>Mechanics Text</label>
        <textarea className="input w-full h-24 resize-none" name="mechanics_text" value={item.mechanics_text || ''} onChange={handleChange} placeholder="While wearing this cloak, you have advantage on..." />
      </div>

      <div className="mb-6">
        <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1">MECHANICAL EFFECT</label>
        <textarea className="input w-full h-24 resize-none font-mono text-sm border-[var(--color-primary)]" name="effect" value={item.effect} onChange={handleChange} placeholder="As a bonus action, you can cause the cloak to billow dramatically." />
      </div>

      <div className="flex gap-3 justify-end">
        <button className="btn btn--secondary" onClick={onCancel}>Cancel</button>
        <button className="btn btn--primary" onClick={() => onSave(item)}>Save Item</button>
      </div>
    </div>
  );
}
