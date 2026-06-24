'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';

interface DMNotesPanelProps {
  notes: string;
  onSave: (notes: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function DMNotesPanel({ notes, onSave, isCollapsed, onToggleCollapse }: DMNotesPanelProps) {
  const [localNotes, setLocalNotes] = useState(notes);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync from prop if external update
  useEffect(() => {
    setLocalNotes(notes);
  }, [notes]);

  // Debounced autosave (5 seconds per spec)
  const debouncedSave = useCallback((value: string) => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    setSaveStatus('saving');
    saveTimerRef.current = setTimeout(() => {
      onSave(value);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 5000);
  }, [onSave]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setLocalNotes(value);
    debouncedSave(value);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // Save immediately on blur
  const handleBlur = () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    onSave(localNotes);
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  return (
    <div className="dm-notes-panel" style={{ borderTop: '1px solid var(--color-border)' }}>
      <button
        onClick={onToggleCollapse}
        className="dm-notes-panel__header"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <span style={{ fontSize: '12px', transition: 'transform 0.2s', transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0)' }}>▼</span>
          <h3 style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-emerald)', margin: 0, fontFamily: 'var(--font-ui)' }}>
            DM Notes (Private)
          </h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          {saveStatus === 'saving' && (
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', animation: 'pulse 1s ease-in-out infinite' }}>
              Saving...
            </span>
          )}
          {saveStatus === 'saved' && (
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)' }}>
               Saved
            </span>
          )}
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', background: 'hsla(142, 55%, 42%, 0.1)', padding: '2px 6px', borderRadius: 'var(--radius-sm)' }}>
             Not visible to players
          </span>
        </div>
      </button>

      {!isCollapsed && (
        <textarea
          className="dm-notes-panel__textarea"
          placeholder="Jot down plot points, NPC names, secret traps, or combat notes. Only you can see this — it will never be sent to players."
          value={localNotes}
          onChange={handleChange}
          onBlur={handleBlur}
        />
      )}
    </div>
  );
}
