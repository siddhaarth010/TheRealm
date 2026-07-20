import React, { useState } from 'react';
import { SessionRecap } from '@realm/shared';

interface SessionRecapFormProps {
  campaignId: string;
  onClose: () => void;
  onSave: (recap: Omit<SessionRecap, 'id' | 'date'>) => void;
  suggestedRolls?: string[];
  suggestedLocations?: string[];
}

export function SessionRecapForm({
  campaignId,
  onClose,
  onSave,
  suggestedRolls = [],
  suggestedLocations = []
}: SessionRecapFormProps) {
  const [keyEventsText, setKeyEventsText] = useState('');
  const [outcome, setOutcome] = useState('');
  const [cliffhanger, setCliffhanger] = useState('');
  const [mvpMoment, setMvpMoment] = useState('');
  const [selectedRolls, setSelectedRolls] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);

  const handleSave = () => {
    const key_events = keyEventsText
      .split('\n')
      .map(line => line.replace(/^- /, '').trim())
      .filter(line => line.length > 0);

    onSave({
      campaign_id: campaignId,
      session_number: 0, // Handled by parent
      key_events,
      outcome,
      cliffhanger,
      mvp_moment: mvpMoment,
      notable_rolls: selectedRolls,
      locations_visited: selectedLocations
    });
  };

  const toggleRoll = (roll: string) => {
    setSelectedRolls(prev => prev.includes(roll) ? prev.filter(r => r !== roll) : [...prev, roll]);
  };

  const toggleLocation = (loc: string) => {
    setSelectedLocations(prev => prev.includes(loc) ? prev.filter(l => l !== loc) : [...prev, loc]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fadeIn">
      <div className="card w-full max-w-2xl bg-[var(--color-bg-deep)] border-[var(--color-border)] animate-fadeInUp flex flex-col" style={{ maxHeight: '90vh' }}>
        
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold font-display text-[var(--color-accent-400)]">
            End Session & Generate Recap
          </h2>
          <button onClick={onClose} className="text-[var(--color-text-secondary)] hover:text-white"></button>
        </div>

        <p className="text-sm text-[var(--color-text-secondary)] mb-6">
          Summarize what happened tonight. The system will automatically combine your narrative notes with the mechanical data (dice rolls, HP, locations) to create a formatted Session Chronicle.
        </p>

        <div className="flex-1 overflow-y-auto min-h-0 pr-2 space-y-6">
          
          {/* DM Narrative Inputs */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Key Events (Bullet points)</label>
              <textarea
                className="input min-h-[100px]"
                placeholder="- The party entered the dungeon&#10;- Fought 3 goblins&#10;- Found a hidden chest"
                value={keyEventsText}
                onChange={e => setKeyEventsText(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">Session Outcome (1-2 sentences)</label>
              <input
                className="input"
                placeholder="The party secured the area but realizes a bigger threat looms."
                value={outcome}
                onChange={e => setOutcome(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">Cliffhanger (Where did we stop?)</label>
              <input
                className="input"
                placeholder="A massive roar echoes from the deep cavern below..."
                value={cliffhanger}
                onChange={e => setCliffhanger(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1 text-[var(--color-accent-300)]">MVP Moment (Optional)</label>
              <input
                className="input"
                placeholder="Valeros single-handedly held the door against the horde!"
                value={mvpMoment}
                onChange={e => setMvpMoment(e.target.value)}
              />
            </div>
          </div>

          <hr className="border-[var(--color-border)]" />

          {/* Automated Data Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Auto-Logged Data
            </h3>
            
            {suggestedRolls.length > 0 && (
              <div>
                <label className="block text-xs mb-2">Select Notable Rolls to include:</label>
                <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 bg-[var(--color-bg-base)] rounded">
                  {suggestedRolls.map((roll, idx) => (
                    <label key={idx} className="flex items-center gap-2 text-sm cursor-pointer hover:text-white transition-colors">
                      <input 
                        type="checkbox" 
                        checked={selectedRolls.includes(roll)}
                        onChange={() => toggleRoll(roll)}
                        className="accent-[var(--color-accent-400)]"
                      />
                      {roll}
                    </label>
                  ))}
                </div>
              </div>
            )}

            {suggestedLocations.length > 0 && (
              <div>
                <label className="block text-xs mb-2">Locations visited:</label>
                <div className="flex flex-wrap gap-2">
                  {suggestedLocations.map((loc, idx) => (
                    <button
                      key={idx}
                      onClick={() => toggleLocation(loc)}
                      className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                        selectedLocations.includes(loc) 
                          ? 'border-[var(--color-accent-400)] bg-[var(--color-accent-500)]/20 text-[var(--color-accent-200)]' 
                          : 'border-[var(--color-border)] text-[var(--color-text-secondary)]'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
          <button onClick={onClose} className="btn btn--secondary">Cancel</button>
          <button 
            onClick={handleSave} 
            className="btn btn--primary"
            disabled={!keyEventsText.trim()}
          >
            Generate Recap & End Session
          </button>
        </div>

      </div>
    </div>
  );
}
