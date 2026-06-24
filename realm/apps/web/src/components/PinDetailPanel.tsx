'use client';

import React, { useState } from 'react';
import { MapPin } from '@realm/shared';

interface PinDetailPanelProps {
  pin: MapPin;
  isDm: boolean;
  onClose: () => void;
  onUpdate: (updatedPin: MapPin) => void;
  onToggleReveal: (isRevealed: boolean) => void;
}

export default function PinDetailPanel({ pin, isDm, onClose, onUpdate, onToggleReveal }: PinDetailPanelProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(pin.name);
  const [editDesc, setEditDesc] = useState(pin.description);
  const [editNotes, setEditNotes] = useState(pin.dm_notes || '');

  const handleSave = () => {
    onUpdate({
      ...pin,
      name: editName,
      description: editDesc,
      dm_notes: editNotes,
    });
    setIsEditing(false);
  };

  return (
    <div className="absolute top-0 right-0 h-full w-80 glass-panel shadow-xl p-4 overflow-y-auto flex flex-col z-10" style={{ zIndex: 'var(--z-modal)' }}>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">{isEditing ? 'Edit Location' : pin.name}</h2>
        <button onClick={onClose} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
          
        </button>
      </div>

      {isEditing ? (
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1 uppercase tracking-wider">Name</label>
            <input 
              className="input w-full" 
              value={editName} 
              onChange={e => setEditName(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1 uppercase tracking-wider">Description (Public)</label>
            <textarea 
              className="input w-full h-24 resize-none" 
              value={editDesc} 
              onChange={e => setEditDesc(e.target.value)} 
            />
          </div>
          {isDm && (
            <div>
              <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1 uppercase tracking-wider">DM Notes (Private)</label>
              <textarea 
                className="input w-full h-32 resize-none border-[var(--color-primary)]" 
                value={editNotes} 
                onChange={e => setEditNotes(e.target.value)} 
                placeholder="Secrets, loot, DCs..."
              />
            </div>
          )}
          <div className="flex gap-2 mt-2">
            <button className="btn btn--primary flex-1" onClick={handleSave}>Save</button>
            <button className="btn btn--secondary flex-1" onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="bg-[var(--color-bg-tertiary)] p-3 rounded text-sm text-[var(--color-text-primary)]">
            {pin.description || <span className="text-[var(--color-text-secondary)] italic">No description provided.</span>}
          </div>
          
          {isDm && (
            <>
              <div className="mt-4">
                <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1 uppercase tracking-wider">Private DM Notes</label>
                <div className="bg-[var(--color-bg-tertiary)] p-3 rounded text-sm text-[var(--color-accent-200)] border-l-2 border-[var(--color-accent-500)] whitespace-pre-wrap">
                  {pin.dm_notes || <span className="opacity-50 italic">No private notes.</span>}
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-[var(--color-border)]">
                <span className="text-sm font-bold text-[var(--color-text-secondary)]">Player Visibility</span>
                <button 
                  onClick={() => onToggleReveal(!pin.is_revealed)}
                  className={`btn btn--sm ${pin.is_revealed ? 'btn--secondary' : 'btn--primary'}`}
                >
                  {pin.is_revealed ? '[Hide]' : '[Reveal]'}
                </button>
              </div>
            </>
          )}

          {isDm && (
             <button className="btn btn--secondary w-full mt-4" onClick={() => setIsEditing(true)}>
               Edit Details
             </button>
          )}
        </div>
      )}
    </div>
  );
}
