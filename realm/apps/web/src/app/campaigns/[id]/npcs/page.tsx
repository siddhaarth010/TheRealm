'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useRealmData } from '../../../../context/RealmDataContext';
import { useAuth } from '../../../../context/AuthContext';
import { NPCEditor } from '@/components/npc/NPCEditor';
import { Book, User, Pencil, X } from 'lucide-react';
import { NPC } from '@realm/shared';
import { ArrowLeft, Plus, Users, Shield, Skull } from 'lucide-react';
import Link from 'next/link';

export default function NPCsPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params?.id as string;
  const { user } = useAuth();
  const { getCampaignDetails, npcs, saveNPC, deleteNPC } = useRealmData();

  const { campaign } = getCampaignDetails(campaignId);
  const [editingNPC, setEditingNPC] = useState<NPC | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  if (!campaign) return null;

  // Protect route
  if (campaign.dm_user_id !== user?.id) {
    return (
      <div className="flex h-screen items-center justify-center p-8 text-center text-[var(--color-danger)]">
        <h2>You do not have permission to view this page.</h2>
      </div>
    );
  }

  const campaignNpcs = npcs.filter(n => n.campaign_id === campaignId);

  const handleSaveNPC = (npc: NPC) => {
    saveNPC(npc);
    setEditingNPC(null);
    setShowCreate(false);
  };

  return (
    <div className="texture-grain min-h-screen" style={{ background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)' }}>
      <div className="p-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <header className="h-14 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] flex items-center justify-between px-6 shrink-0" style={{ zIndex: 'var(--z-header)', margin: '-2rem -2rem 2rem -2rem' }}>
        <div className="flex items-center gap-4">
          <Link href={`/campaigns/${campaignId}`} className="text-[var(--color-text-secondary)] hover:text-white flex items-center gap-2">
            <span>←</span> Back to Hub
          </Link>
          <div className="h-4 w-px bg-[var(--color-border)]"></div>
          <h2 className="font-bold text-lg m-0 leading-none flex items-center gap-2">
            <Book size={16} className="text-[var(--color-accent-300)]" /> NPC Compendium
          </h2>
          <span className="text-[var(--color-text-secondary)] text-sm hidden md:inline ml-2">Your private journal of allies, villains, and bystanders.</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowCreate(true)} className="btn btn--primary btn--sm flex items-center gap-2" style={{ boxShadow: 'var(--shadow-glow)' }}>
            <Plus size={14} /> Add Entry
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {campaignNpcs.map((npc, index) => (
          <div 
            key={npc.id} 
            className="relative card texture-linen hover-glow border-l-4 border-[var(--color-danger)] p-6 rounded-r-xl group animate-fadeInUp"
            style={{ animationDelay: `${Math.min(index * 100, 500)}ms` }}
          >
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6 border-b border-black/10 dark:border-white/10 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white dark:bg-black rounded-lg flex items-center justify-center text-3xl shadow-md border-4 border-white dark:border-neutral-800 rotate-[-3deg] transform hover:rotate-0 transition-transform">
                    {npc.portrait_url?.startsWith('http') ? (
                      <img src={npc.portrait_url} alt={npc.name} className="w-full h-full object-cover" />
                    ) : (
                      npc.portrait_url || <User size={24} />
                    )}
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-black dark:text-white leading-tight">{npc.name}</h3>
                    {npc.faction && <span className="text-xs font-bold text-[var(--color-primary)] uppercase tracking-widest">{npc.faction}</span>}
                  </div>
                </div>
              </div>
              
              <div className="space-y-4 text-sm text-[var(--color-text-secondary)]">
                {npc.personality && (
                  <div>
                    <strong className="text-[var(--color-danger)] block text-[10px] uppercase tracking-widest mb-1 font-bold">Personality</strong>
                    <p className="line-clamp-2 leading-relaxed">{npc.personality}</p>
                  </div>
                )}
                {npc.mannerisms && (
                  <div>
                    <strong className="text-[var(--color-danger)] block text-[10px] uppercase tracking-widest mb-1 font-bold">Mannerisms</strong>
                    <p className="line-clamp-2 text-lg opacity-80" style={{ fontFamily: '"Brush Script MT", cursive, font-serif' }}>
                      "{npc.mannerisms}"
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
              <button onClick={() => setEditingNPC(npc)} className="btn btn--secondary btn--sm flex items-center gap-1"><Pencil size={12} /> Edit</button>
              <button onClick={() => {
                if (window.confirm(`Delete ${npc.name}?`)) {
                  deleteNPC(campaignId, npc.id);
                }
              }} className="btn btn--primary btn--sm" style={{ backgroundColor: 'var(--color-danger)', borderColor: 'var(--color-danger)' }}><X size={14} /></button>
            </div>
          </div>
        ))}
      </div>
      
      {campaignNpcs.length === 0 && (
          <div className="col-span-full py-12 text-center text-[var(--color-text-secondary)] border border-dashed border-[var(--color-border)] rounded-xl">
            <Users size={48} className="mx-auto mb-4 opacity-50" />
            <p>No NPCs created yet.</p>
            <button onClick={() => setShowCreate(true)} className="text-[var(--color-accent-400)] hover:underline mt-2">Create your first NPC</button>
          </div>
        )}

      {(showCreate || editingNPC) && (
        <NPCEditor
          campaignId={campaignId}
          initialNPC={editingNPC || undefined}
          onSave={handleSaveNPC}
          onCancel={() => {
            setShowCreate(false);
            setEditingNPC(null);
          }}
        />
      )}
      </div>
    </div>
  );
}
