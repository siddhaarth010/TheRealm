import React, { useState } from 'react';
import { NPC, NPCTemplate, NPC_ARCHETYPES } from '@realm/shared';
import { X, Zap } from 'lucide-react';
import { parseStatBlock } from '@/lib/statParser';

interface NPCEditorProps {
  initialNPC?: NPC;
  campaignId: string;
  onSave: (npc: NPC) => void;
  onCancel: () => void;
}

export function NPCEditor({ initialNPC, campaignId, onSave, onCancel }: NPCEditorProps) {
  const [formData, setFormData] = useState<Partial<NPC>>(
    initialNPC || {
      id: `npc-${Date.now()}`,
      campaign_id: campaignId,
      name: '',
      portrait_url: '',
      personality: '',
      mannerisms: '',
      faction: '',
      motivations: '',
      secrets: '',
      stat_block: null,
      archetype_template_id: null
    }
  );

  const applyArchetype = (templateId: string) => {
    const template = NPC_ARCHETYPES.find(t => t.id === templateId);
    if (!template) return;

    setFormData(prev => ({
      ...prev,
      archetype_template_id: template.id,
      personality: template.personality,
      mannerisms: template.mannerisms,
      motivations: template.motivations,
      secrets: template.secrets
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    onSave(formData as NPC);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="glass-panel border border-neutral-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-fadeInUp">
        <div className="sticky top-0 bg-[var(--color-bg-base)]/95 backdrop-blur border-b border-[var(--color-border)] p-4 flex justify-between items-center z-10">
          <h2 className="text-xl font-serif font-bold text-[var(--color-accent-400)]">
            {initialNPC ? 'Edit NPC' : 'Create New NPC'}
          </h2>
          <button onClick={onCancel} className="btn btn--ghost btn--sm"><X size={14} /></button>
        </div>

        <form onSubmit={handleSave} className="p-6 flex flex-col gap-6">
          {/* Quick AI/Text Stat Block Parse */}
          <div className="bg-[var(--color-bg-surface)] border border-[var(--color-border)] rounded-lg p-4">
            <label className="block text-sm font-bold mb-2 flex items-center gap-1">🤖 Auto-Fill from Raw Text (Stat Block / AI Prompt)</label>
            <textarea 
              className="input w-full min-h-[80px]"
              placeholder="Paste a raw monster stat block or text here to auto-fill the NPC data..."
              onBlur={(e) => {
                if (e.target.value.trim().length > 0) {
                   const parsed = parseStatBlock(e.target.value);
                   setFormData(prev => ({
                     ...prev,
                     name: prev.name || parsed.name,
                     stat_block: parsed as any
                   }));
                   alert(`Parsed stats for: ${parsed.name}`);
                }
              }}
            ></textarea>
          </div>

          {/* Quick Archetype Select */}
          {!initialNPC && (
            <div className="bg-[var(--color-accent-500)]/10 border border-[var(--color-accent-400)]/30 rounded-lg p-4">
              <label className="block text-sm font-bold text-[var(--color-accent-400)] mb-2 flex items-center gap-1"><Zap size={14} /> Quick Start with Archetype</label>
              <select 
                className="input w-full"
                value={formData.archetype_template_id || ''}
                onChange={(e) => applyArchetype(e.target.value)}
              >
                <option value="">-- Start from Scratch --</option>
                {NPC_ARCHETYPES.map(arch => (
                  <option key={arch.id} value={arch.id}>{arch.archetype_name}</option>
                ))}
              </select>
              <p className="text-xs text-[var(--color-accent-400)]/70 mt-2">Selecting an archetype will instantly auto-fill the personality and motivation fields below.</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">NPC Name *</label>
              <input
                type="text"
                className="input w-full"
                required
                value={formData.name || ''}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Faction / Organization</label>
              <input
                type="text"
                className="input w-full"
                value={formData.faction || ''}
                onChange={e => setFormData({ ...formData, faction: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Portrait Emoji/URL</label>
            <input
              type="text"
              className="input w-full"
              placeholder="e.g. [NPC] or https://..."
              value={formData.portrait_url || ''}
              onChange={e => setFormData({ ...formData, portrait_url: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Personality</label>
              <textarea
                className="input w-full min-h-[100px]"
                value={formData.personality || ''}
                onChange={e => setFormData({ ...formData, personality: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mannerisms</label>
              <textarea
                className="input w-full min-h-[100px]"
                value={formData.mannerisms || ''}
                onChange={e => setFormData({ ...formData, mannerisms: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Motivations</label>
              <textarea
                className="input w-full min-h-[100px]"
                value={formData.motivations || ''}
                onChange={e => setFormData({ ...formData, motivations: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Secrets</label>
              <textarea
                className="input w-full min-h-[100px]"
                value={formData.secrets || ''}
                onChange={e => setFormData({ ...formData, secrets: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-neutral-800">
            <button type="button" onClick={onCancel} className="btn btn--secondary">Cancel</button>
            <button type="submit" className="btn btn--primary">Save NPC</button>
          </div>
        </form>
      </div>
    </div>
  );
}
