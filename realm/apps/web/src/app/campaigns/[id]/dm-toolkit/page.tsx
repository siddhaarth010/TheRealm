'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useRealmData } from '@/context/RealmDataContext';
import { Globe, Castle, Swords, Map } from 'lucide-react';

export default function DMToolkitPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;
  const { user } = useAuth();
  const { campaigns, members } = useRealmData();

  const campaign = campaigns.find(c => c.id === campaignId);
  const member = members.find(m => m.campaign_id === campaignId && m.user_id === user?.id);

  if (!campaign || !member) return <div className="p-8 text-primary">Loading...</div>;

  if (member.role !== 'dm') {
    return (
      <div className="p-8 text-center text-danger">
        <h2 className="text-2xl font-display">Access Denied</h2>
        <p>This toolkit is for the Game Master only.</p>
        <button className="btn btn--primary mt-4" onClick={() => router.push(`/campaigns/${campaignId}`)}>Return to Campaign</button>
      </div>
    );
  }

  const tools = [
    {
      id: 'world',
      title: 'World Builder',
      description: 'Generate continents, kingdoms, and climates using Azgaar\'s Fantasy Map Generator.',
      icon: <Globe size={48} className="mb-4" style={{ color: 'var(--color-accent-400)' }} />,
      style: { background: 'linear-gradient(to bottom right, #1e3a8a, #1e1b4b)', borderColor: 'rgba(59, 130, 246, 0.3)' },
    },
    {
      id: 'city',
      title: 'City Builder',
      description: 'Instantly generate medieval fantasy cities, towns, and villages with districts and walls.',
      icon: <Castle size={48} className="mb-4 text-warning" />,
      style: { background: 'linear-gradient(to bottom right, #78350f, #451a03)', borderColor: 'rgba(249, 115, 22, 0.3)' },
    },
    {
      id: 'dungeon',
      title: 'Dungeon Builder',
      description: 'Create random dungeon layouts, perfect for quick encounters and one-shots.',
      icon: <Map size={48} className="mb-4 text-secondary" />,
      style: { background: 'linear-gradient(to bottom right, #1f2937, #030712)', borderColor: 'rgba(107, 114, 128, 0.3)' },
    },
    {
      id: 'encounter',
      title: 'Encounter Balancer',
      description: 'Balance your combat encounters mathematically based on party level and monster CR.',
      icon: <Swords size={48} className="mb-4 text-danger" />,
      style: { background: 'linear-gradient(to bottom right, #7f1d1d, #4c0519)', borderColor: 'rgba(239, 68, 68, 0.3)' },
    }
  ];

  return (
    <div className="min-h-screen bg-deepest text-primary p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <header className="mb-12">
          <button 
            onClick={() => router.push(`/campaigns/${campaignId}`)} 
            className="btn btn--ghost mb-6 text-secondary"
          >
            ← Back to {campaign.name}
          </button>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4" style={{ color: 'var(--color-accent-400)' }}>
            DM Toolkit
          </h1>
          <p className="text-lg text-secondary max-w-2xl">
            A suite of powerful, open-source worldbuilding tools and utilities designed exclusively for Game Masters. Generate entire continents or balance your next deadly encounter.
          </p>
        </header>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => router.push(`/campaigns/${campaignId}/dm-toolkit/${tool.id}`)}
              className="text-left relative overflow-hidden border-2 rounded-2xl p-8 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl group"
              style={tool.style}
            >
              <div className="relative z-10">
                {tool.icon}
                <h3 className="text-2xl font-display font-bold mb-2 text-white transition-colors" style={{ color: 'var(--color-text-primary)' }}>
                  {tool.title}
                </h3>
                <p className="text-secondary leading-relaxed text-sm md:text-base">
                  {tool.description}
                </p>
              </div>
              
              {/* Decorative background flair */}
              <div className="absolute -bottom-10 -right-10 opacity-10 group-hover:opacity-20 transition-opacity duration-500 transform group-hover:scale-110">
                {tool.icon}
              </div>
            </button>
          ))}
        </div>

      </div>
    </div>
  );
}
