import React, { useState } from 'react';
import { NPC } from '@realm/shared';
import { useRealmData } from '../../context/RealmDataContext';
import { X } from 'lucide-react';

interface NPCQuickAccessProps {
  npcs: NPC[];
  onClose: () => void;
}

export function NPCQuickAccess({ npcs, onClose }: NPCQuickAccessProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNPC, setSelectedNPC] = useState<NPC | null>(null);

  const filteredNPCs = npcs.filter(n => n.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="absolute top-20 right-20 w-80 glass-panel card--raised z-[100] overflow-hidden flex flex-col" style={{ maxHeight: '600px' }}>
      {/* Header */}
      <div className="p-3 flex justify-between items-center border-b border-[var(--color-border)] cursor-move bg-[var(--color-bg-raised)]">
        <h3 className="text-[var(--color-text-primary)] flex items-center gap-2" style={{ margin: 0 }}>
           NPC Quick Access
        </h3>
        <button onClick={onClose} className="btn btn--ghost btn--sm"><X size={14} /></button>
      </div>

      {selectedNPC ? (
        // Detail View
        <div className="p-4 overflow-y-auto flex-1 min-h-0">
          <button onClick={() => setSelectedNPC(null)} className="text-xs text-[var(--color-accent-400)] hover:underline mb-4 flex items-center gap-1">
            ← Back to list
          </button>
          
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[var(--color-bg-deep)] rounded-full flex items-center justify-center text-xl overflow-hidden border border-[var(--color-border)] shrink-0">
              {selectedNPC.portrait_url?.startsWith('http') ? (
                <img src={selectedNPC.portrait_url} alt={selectedNPC.name} className="w-full h-full object-cover" />
              ) : (
                selectedNPC.portrait_url || ''
              )}
            </div>
            <div>
              <h4 className="text-lg leading-tight text-[var(--color-text-primary)]" style={{ margin: 0 }}>{selectedNPC.name}</h4>
              <div className="text-xs text-[var(--color-text-secondary)]">{selectedNPC.faction}</div>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            {selectedNPC.personality && (
              <div>
                <strong className="text-[var(--color-accent-400)] uppercase text-[10px] tracking-wider block mb-1">Personality</strong>
                <p className="text-[var(--color-text-secondary)]">{selectedNPC.personality}</p>
              </div>
            )}
            {selectedNPC.mannerisms && (
              <div>
                <strong className="text-[var(--color-accent-400)] uppercase text-[10px] tracking-wider block mb-1">Mannerisms</strong>
                <p className="text-[var(--color-text-secondary)] italic">{selectedNPC.mannerisms}</p>
              </div>
            )}
            {selectedNPC.motivations && (
              <div>
                <strong className="text-[var(--color-accent-400)] uppercase text-[10px] tracking-wider block mb-1">Motivations</strong>
                <p className="text-[var(--color-text-secondary)]">{selectedNPC.motivations}</p>
              </div>
            )}
            {selectedNPC.secrets && (
              <div className="bg-[var(--color-danger)]/10 p-2 rounded border border-[var(--color-danger)]/30">
                <strong className="text-[var(--color-danger)] uppercase text-[10px] tracking-wider block mb-1">Secret</strong>
                <p className="text-[var(--color-text-primary)]">{selectedNPC.secrets}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        // List View
        <>
          <div className="p-3 border-b border-[var(--color-border)]">
            <input
              type="text"
              placeholder="Search NPCs..."
              className="input w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="overflow-y-auto flex-1 min-h-0 p-2 space-y-1">
            {filteredNPCs.length === 0 ? (
              <div className="text-center text-[var(--color-text-secondary)] text-sm py-4">No NPCs found.</div>
            ) : (
              filteredNPCs.map(npc => (
                <button
                  key={npc.id}
                  onClick={() => setSelectedNPC(npc)}
                  className="w-full text-left p-2 hover:bg-[var(--color-bg-raised)] rounded flex items-center gap-3 transition-colors"
                >
                  <div className="w-8 h-8 bg-[var(--color-bg-deep)] border border-[var(--color-border)] rounded-full flex items-center justify-center text-sm overflow-hidden shrink-0">
                    {npc.portrait_url?.startsWith('http') ? (
                      <img src={npc.portrait_url} alt={npc.name} className="w-full h-full object-cover" />
                    ) : (
                      npc.portrait_url || ''
                    )}
                  </div>
                  <div className="truncate">
                    <div className="font-medium text-sm truncate text-[var(--color-text-primary)]">{npc.name}</div>
                    <div className="text-xs text-[var(--color-text-secondary)] truncate">{npc.faction || 'No faction'}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
