'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRealmData } from '../../../context/RealmDataContext';
import { CampaignTone } from '@realm/shared';

export default function CreateCampaignPage() {
  const router = useRouter();
  const { createCampaign } = useRealmData();

  const [name, setName] = useState('');
  const [tone, setTone] = useState<CampaignTone>('epic');
  const [maxPlayers, setMaxPlayers] = useState(5);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a campaign name.');
      return;
    }
    setError('');
    setIsSubmitting(true);

    try {
      const newCampaign = createCampaign(name.trim(), tone, maxPlayers);
      router.push(`/campaigns/${newCampaign.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create campaign.');
      setIsSubmitting(false);
    }
  };

  // Tone options descriptive copy
  const toneOptions = [
    { value: 'epic' as CampaignTone, label: 'Epic Fantasy', desc: 'Heroic deeds, high stakes, and legendary magic.', emoji: '', border: 'var(--color-accent-400)', bg: 'hsla(36, 84%, 52%, 0.1)' },
    { value: 'funny' as CampaignTone, label: 'Lighthearted / Silly', desc: 'Comedic banter, bizarre NPCs, and casual fun.', emoji: '', border: 'var(--color-topaz)', bg: 'hsla(45, 85%, 55%, 0.1)' },
    { value: 'serious' as CampaignTone, label: 'Serious / Gritty', desc: 'Deep lore, political intrigue, and high tactical challenge.', emoji: '', border: 'var(--color-sapphire)', bg: 'hsla(215, 60%, 50%, 0.1)' },
    { value: 'horror' as CampaignTone, label: 'Gothic Horror', desc: 'Grim atmospheres, sanity checks, and deadly threats.', emoji: '', border: 'var(--color-danger)', bg: 'hsla(0, 65%, 52%, 0.1)' }
  ];

  return (
    <div className="texture-grain" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, var(--color-bg-deep) 0%, var(--color-bg-deepest) 100%)',
      padding: 'var(--space-4)'
    }}>
      <div className="card card--raised texture-linen animate-fadeInUp" style={{ width: '100%', maxWidth: '560px', border: '1px solid var(--color-border)' }}>
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <button onClick={() => router.back()} className="btn btn--ghost btn--sm" style={{ paddingLeft: 0, color: 'var(--color-text-secondary)' }}>
            ← Back to Dashboard
          </button>
          <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', fontFamily: 'var(--font-display)', marginTop: 'var(--space-3)' }}>
            Start Your Campaign
          </h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Configure your campaign vibe and invite link in seconds.
          </p>
        </div>

        {error && (
          <div className="badge badge--danger" style={{ display: 'block', width: '100%', padding: 'var(--space-2)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-4)', textAlign: 'center', textTransform: 'none' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Campaign Name */}
          <div>
            <label className="label" htmlFor="campaignName">Campaign Name</label>
            <input
              id="campaignName"
              type="text"
              className="input"
              placeholder="e.g. Shadow of the Dragon Lord"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          {/* Tone Vibe */}
          <div>
            <label className="label">Campaign Vibe (Tone)</label>
            <div className="grid grid-cols-2 gap-4" style={{ marginTop: 'var(--space-2)' }}>
              {toneOptions.map((opt) => (
                <div
                  key={opt.value}
                  onClick={() => !isSubmitting && setTone(opt.value)}
                  style={{
                    padding: 'var(--space-4)',
                    borderRadius: 'var(--radius-md)',
                    border: tone === opt.value ? `2px solid ${opt.border}` : '1px solid var(--color-border)',
                    background: tone === opt.value ? opt.bg : 'var(--color-bg-base)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                  className="flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2">
                    <span style={{ fontSize: 'var(--text-lg)' }}>{opt.emoji}</span>
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>{opt.label}</strong>
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: '1.4' }}>
                    {opt.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Group Size */}
          <div>
            <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-2)' }}>
              <label className="label" style={{ marginBottom: 0 }}>Max Players</label>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-bold)', color: 'var(--color-accent-300)' }}>
                {maxPlayers} Players + 1 DM
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="7"
              value={maxPlayers}
              onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
              disabled={isSubmitting}
              style={{
                width: '100%',
                accentColor: 'var(--color-accent-400)',
                background: 'var(--color-bg-surface)',
                height: '6px',
                borderRadius: 'var(--radius-full)',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
            <div className="flex justify-between" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginTop: 'var(--space-1)' }}>
              <span>3 Players (Tactical)</span>
              <span>5 Players (Ideal)</span>
              <span>7 Players (Max)</span>
            </div>
          </div>

          <button type="submit" className="btn btn--primary w-full btn--lg" style={{ marginTop: 'var(--space-2)' }} disabled={isSubmitting}>
            {isSubmitting ? 'Summoning Realm...' : 'Summon Campaign Hub'}
          </button>
        </form>
      </div>
    </div>
  );
}
