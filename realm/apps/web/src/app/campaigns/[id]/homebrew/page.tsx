'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRealmData } from '@/context/RealmDataContext';
import MonsterEditor from '@/components/homebrew/MonsterEditor';
import ItemEditor from '@/components/homebrew/ItemEditor';
import SpellEditor from '@/components/homebrew/SpellEditor';
import { EntityDetailModal } from '@/components/homebrew/EntityDetailModal';
import { SRD_MONSTERS, SRD_SPELLS, SRD_ITEMS } from '@realm/shared';
import { Skull, Backpack, Sparkles } from 'lucide-react';

type Tab = 'monsters' | 'items' | 'spells';

export default function HomebrewManagerPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();
  const { 
    campaigns, 
    homebrew, 
    saveHomebrewMonster, 
    deleteHomebrewMonster,
    saveHomebrewItem,
    deleteHomebrewItem,
    saveHomebrewSpell,
    deleteHomebrewSpell
  } = useRealmData();

  const [activeTab, setActiveTab] = useState<Tab>('monsters');
  const [editingEntityId, setEditingEntityId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [viewMode, setViewMode] = useState<'custom' | 'srd'>('custom');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewingEntity, setViewingEntity] = useState<{ entity: any, type: 'monster' | 'item' | 'spell', source: 'custom' | 'srd' } | null>(null);

  const campaign = campaigns.find(c => c.id === id);
  const isDm = campaign?.dm_user_id === user?.id;
  const registry = homebrew[id] || { monsters: [], items: [], spells: [] };

  useEffect(() => {
    if (!user || (!campaign && campaigns.length > 0)) {
      router.push('/dashboard');
    } else if (campaign && !isDm) {
      // Only DMs can access homebrew manager
      router.push(`/campaigns/${id}`);
    }
  }, [user, campaign, campaigns, isDm, id, router]);

  if (!campaign || !isDm) return <div className="p-8 text-center">Loading...</div>;

  const resetEditor = () => {
    setIsCreating(false);
    setEditingEntityId(null);
  };

  const handleCloneEntity = (entity: any, type: string) => {
    const clonedEntity = {
      ...entity,
      id: `hb_${type}_${Date.now()}`,
      name: `${entity.name} (Clone)`,
      is_srd: false
    };
    if (type === 'monster') {
      saveHomebrewMonster(id, clonedEntity);
      setActiveTab('monsters');
    } else if (type === 'item') {
      saveHomebrewItem(id, clonedEntity);
      setActiveTab('items');
    } else if (type === 'spell') {
      saveHomebrewSpell(id, clonedEntity);
      setActiveTab('spells');
    }
    setViewMode('custom');
  };

  return (
    <div className="texture-grain flex flex-col h-screen" style={{ background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)' }}>
      <header className="h-14 border-b border-[var(--color-border)] texture-linen flex items-center justify-between px-6 shrink-0" style={{ zIndex: 'var(--z-header)' }}>
        <div className="flex items-center gap-4">
          <Link href={`/campaigns/${id}`} className="text-[var(--color-text-secondary)] hover:text-white flex items-center gap-2">
            <span>←</span> Back to Hub
          </Link>
          <div className="h-4 w-px bg-[var(--color-border)]"></div>
          <h1 className="font-bold text-lg">{campaign.name} <span className="text-[var(--color-text-secondary)] font-normal ml-2">Homebrew Manager</span></h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto min-h-0 p-8">
        {!isCreating && !editingEntityId ? (
          <div className="max-w-5xl mx-auto" style={{ maxWidth: '64rem', margin: '0 auto' }}>
            {/* Tabs */}
            <div className="flex gap-4" style={{ marginBottom: 'var(--space-8)', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-4)' }}>
              <button 
                className={`tab-button tab-button--monsters ${activeTab === 'monsters' ? 'active' : ''}`}
                onClick={() => setActiveTab('monsters')}
              >
                 <Skull size={14} className="inline mr-1" /> Monsters ({registry.monsters.length})
              </button>
              <button 
                className={`tab-button tab-button--items ${activeTab === 'items' ? 'active' : ''}`}
                onClick={() => setActiveTab('items')}
              >
                <Backpack size={14} className="inline mr-1" /> Items ({registry.items.length})
              </button>
              <button 
                className={`tab-button tab-button--spells ${activeTab === 'spells' ? 'active' : ''}`}
                onClick={() => setActiveTab('spells')}
              >
                 <Sparkles size={14} className="inline mr-1" /> Spells ({registry.spells.length})
              </button>
            </div>

            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-6)' }}>
              <h2 className="text-2xl font-bold capitalize" style={{ fontSize: 'var(--text-2xl)', fontWeight: 'bold' }}>
                {viewMode === 'srd' ? `SRD ${activeTab} Compendium` : `Your Custom ${activeTab}`}
              </h2>
              <div className="flex" style={{ background: 'var(--color-bg-deep)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-1)', marginRight: 'var(--space-4)' }}>
                <button 
                  className={`btn btn--sm ${viewMode === 'custom' ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => setViewMode('custom')}
                >
                  Custom
                </button>
                <button 
                  className={`btn btn--sm ${viewMode === 'srd' ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => setViewMode('srd')}
                >
                  SRD Compendium
                </button>
              </div>
              {viewMode !== 'srd' && (
                <button className="btn btn--primary" onClick={() => setIsCreating(true)}>
                  + Create New {activeTab.slice(0, -1)}
                </button>
              )}
            </div>

            {viewMode === 'srd' && (
              <div className="mb-6">
                <input 
                  type="text" 
                  placeholder={`Search SRD ${activeTab}...`} 
                  className="input w-full bg-[var(--color-bg-deep)] border-[var(--color-border)]"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
            )}

            {/* List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeTab === 'monsters' && viewMode === 'custom' && registry.monsters.map((m, index) => (
                <div key={m.id} className="card texture-linen hover-glow p-5 flex flex-col animate-fadeInUp border-l-4 border-[var(--color-danger)] group" style={{ animationDelay: `${Math.min(index * 50, 400)}ms` }}>
                  <div className="flex justify-between items-start mb-3 border-b border-white/5 pb-2">
                    <h3 className="font-serif font-bold text-xl text-[var(--color-danger)] group-hover:text-[var(--color-accent-400)] transition-colors">{m.name}</h3>
                    <span className="bg-[var(--color-danger)]/20 text-[var(--color-danger)] border border-[var(--color-danger)]/30 px-2 py-1 rounded text-xs font-bold shadow-inner">CR {m.estimated_cr || m.cr}</span>
                  </div>
                  <div className="text-sm text-[var(--color-text-secondary)] mb-5 flex-1 font-medium">
                    {m.size} {m.type}, <span className="italic opacity-80">{m.alignment}</span>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="btn btn--secondary btn--sm flex-1 bg-white/5 border-white/10 hover:bg-white/10" onClick={() => setViewingEntity({ entity: m, type: 'monster', source: 'custom' })}>View</button>
                    <button className="btn btn--secondary btn--sm flex-1 bg-white/5 border-white/10 hover:bg-white/10" onClick={() => setEditingEntityId(m.id)}>Edit</button>
                    <button className="btn btn--sm" style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={() => deleteHomebrewMonster(id, m.id)}>Delete</button>
                  </div>
                </div>
              ))}

              {activeTab === 'monsters' && viewMode === 'srd' && SRD_MONSTERS
                .filter(m => m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.type.toLowerCase().includes(searchQuery.toLowerCase()) || m.cr.includes(searchQuery))
                .slice(0, 50)
                .map(m => (
                <div key={m.id} className="card texture-linen hover-glow p-4 flex flex-col animate-fadeInUp">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{m.name}</h3>
                    <span className="badge badge--epic">CR {m.cr}</span>
                  </div>
                  <div className="text-sm text-[var(--color-text-secondary)] mb-2 flex-1">
                    {m.size} {m.type}, {m.alignment}
                  </div>
                  <div className="text-xs text-[var(--color-text-secondary)] mb-4">
                    AC: {m.ac} | HP: {m.hp}
                  </div>
                  <button className="btn btn--secondary btn--sm w-full mt-auto" onClick={() => setViewingEntity({ entity: m, type: 'monster', source: 'srd' })}>
                    View Details
                  </button>
                </div>
              ))}

              {activeTab === 'items' && viewMode === 'custom' && registry.items.map((i, index) => (
                <div key={i.id} className="card texture-linen hover-glow p-5 flex flex-col animate-fadeInUp border-l-4 border-[var(--color-accent-400)] group" style={{ animationDelay: `${Math.min(index * 50, 400)}ms` }}>
                  <div className="flex justify-between items-start mb-3 border-b border-white/5 pb-2">
                    <h3 className="font-serif font-bold text-xl text-[var(--color-accent-200)] group-hover:text-[var(--color-accent-100)] transition-colors">{i.name}</h3>
                    <span className="bg-[var(--color-accent-400)]/20 text-[var(--color-accent-300)] border border-[var(--color-accent-400)]/30 px-2 py-1 rounded text-xs font-bold capitalize shadow-inner">{i.rarity.replace('_', ' ')}</span>
                  </div>
                  <div className="text-sm text-[var(--color-text-secondary)] mb-5 flex-1 font-medium">
                    {i.type} {i.requires_attunement && <span className="text-[var(--color-danger)] text-xs ml-1">(Attunement)</span>}
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="btn btn--secondary btn--sm flex-1 bg-white/5 border-white/10 hover:bg-white/10" onClick={() => setViewingEntity({ entity: i, type: 'item', source: 'custom' })}>View</button>
                    <button className="btn btn--secondary btn--sm flex-1 bg-white/5 border-white/10 hover:bg-white/10" onClick={() => setEditingEntityId(i.id)}>Edit</button>
                    <button className="btn btn--sm" style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={() => deleteHomebrewItem(id, i.id)}>Delete</button>
                  </div>
                </div>
              ))}

              {activeTab === 'items' && viewMode === 'srd' && SRD_ITEMS
                .filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .slice(0, 50)
                .map(i => (
                <div key={i.id} className="card texture-linen hover-glow p-4 flex flex-col animate-fadeInUp">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{i.name}</h3>
                    <span className="badge badge--funny capitalize">{i.rarity?.replace('_', ' ') || 'Unknown'}</span>
                  </div>
                  <div className="text-sm text-[var(--color-text-secondary)] mb-4 flex-1">
                    {i.type} {i.requires_attunement && '(Requires Attunement)'}
                  </div>
                  <button className="btn btn--secondary btn--sm w-full mt-auto" onClick={() => setViewingEntity({ entity: i, type: 'item', source: 'srd' })}>
                    View Details
                  </button>
                </div>
              ))}

              {activeTab === 'spells' && viewMode === 'custom' && registry.spells.map((s, index) => (
                <div key={s.id} className="card texture-linen hover-glow p-5 flex flex-col animate-fadeInUp border-l-4 border-[var(--color-primary)] group" style={{ animationDelay: `${Math.min(index * 50, 400)}ms` }}>
                  <div className="flex justify-between items-start mb-3 border-b border-white/5 pb-2">
                    <h3 className="font-serif font-bold text-xl text-[var(--color-primary)] group-hover:text-[var(--color-accent-400)] transition-colors">{s.name}</h3>
                    <span className="bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/30 px-2 py-1 rounded text-xs font-bold shadow-inner">{s.level === 0 ? 'Cantrip' : `Level ${s.level}`}</span>
                  </div>
                  <div className="text-sm text-[var(--color-text-secondary)] mb-5 flex-1 font-medium italic">
                    {s.school} Magic
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="btn btn--secondary btn--sm flex-1 bg-white/5 border-white/10 hover:bg-white/10" onClick={() => setViewingEntity({ entity: s, type: 'spell', source: 'custom' })}>View</button>
                    <button className="btn btn--secondary btn--sm flex-1 bg-white/5 border-white/10 hover:bg-white/10" onClick={() => setEditingEntityId(s.id)}>Edit</button>
                    <button className="btn btn--sm" style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={() => deleteHomebrewSpell(id, s.id)}>Delete</button>
                  </div>
                </div>
              ))}

              {activeTab === 'spells' && viewMode === 'srd' && SRD_SPELLS
                .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.school.toLowerCase().includes(searchQuery.toLowerCase()))
                .slice(0, 50)
                .map(s => (
                <div key={s.id} className="card texture-linen hover-glow p-4 flex flex-col animate-fadeInUp">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{s.name}</h3>
                    <span className="badge badge--serious">{s.level === 0 ? 'Cantrip' : `Level ${s.level}`}</span>
                  </div>
                  <div className="text-sm text-[var(--color-text-secondary)] mb-4 flex-1">
                    {s.school} | {s.classes?.join(', ')}
                  </div>
                  <button className="btn btn--secondary btn--sm w-full mt-auto" onClick={() => setViewingEntity({ entity: s, type: 'spell', source: 'srd' })}>
                    View Details
                  </button>
                </div>
              ))}

              {registry[activeTab].length === 0 && viewMode === 'custom' && (
                <div className="col-span-full text-center" style={{ padding: 'var(--space-12)', color: 'var(--color-text-secondary)', background: 'var(--color-bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-border)' }}>
                  No custom {activeTab} created yet.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="pb-12">
            {activeTab === 'monsters' && (
              <MonsterEditor 
                initialData={editingEntityId ? registry.monsters.find(m => m.id === editingEntityId) : undefined}
                onSave={(m) => { saveHomebrewMonster(id, m); resetEditor(); }}
                onCancel={resetEditor}
              />
            )}
            {activeTab === 'items' && (
              <ItemEditor 
                initialData={editingEntityId ? registry.items.find(i => i.id === editingEntityId) : undefined}
                onSave={(i) => { saveHomebrewItem(id, i); resetEditor(); }}
                onCancel={resetEditor}
              />
            )}
            {activeTab === 'spells' && (
              <SpellEditor 
                initialData={editingEntityId ? registry.spells.find(s => s.id === editingEntityId) : undefined}
                onSave={(s) => { saveHomebrewSpell(id, s); resetEditor(); }}
                onCancel={resetEditor}
              />
            )}
          </div>
        )}
      </main>

      {viewingEntity && (
        <EntityDetailModal 
          entity={viewingEntity.entity}
          type={viewingEntity.type}
          source={viewingEntity.source}
          onClose={() => setViewingEntity(null)}
          onClone={handleCloneEntity}
        />
      )}
    </div>
  );
}
