'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { useRealmData } from '../../../context/RealmDataContext';
import { Campaign } from '@realm/shared';

export default function JoinCampaignPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { campaigns, joinCampaign, members } = useRealmData();

  const code = params?.code as string;
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    if (code) {
      const match = campaigns.find(c => c.invite_code.toUpperCase() === code.toUpperCase());
      if (match) {
        setCampaign(match);
      } else {
        setError('No active campaign found with this invite code.');
      }
      setIsLoading(false);
    }
  }, [code, campaigns]);

  const handleJoin = async () => {
    if (!user) {
      // Direct unauthenticated user to signup page, passing redirect URL
      router.push(`/signup?redirect=/join/${code}`);
      return;
    }

    setIsJoining(true);
    try {
      const targetId = await joinCampaign(code);
      router.push(`/campaigns/${targetId}`);
    } catch (err: any) {
      setError(err.message || 'Failed to join campaign.');
      setIsJoining(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)' }}>
        <div className="animate-pulse" style={{ fontSize: 'var(--text-lg)' }}>Entering Tavern...</div>
      </div>
    );
  }

  // Find DM name for display
  let dmName = 'Eldrin the GM';
  if (campaign) {
    const dmMember = members.find(m => m.campaign_id === campaign.id && m.role === 'dm');
    if (dmMember) {
      if (dmMember.user_id === user?.id) {
        dmName = user.display_name;
      } else if (dmMember.user_id === 'mock-user-dm-999') {
        dmName = 'Eldrin the GM';
      }
    }
  }

  const currentMembersCount = campaign ? members.filter(m => m.campaign_id === campaign.id).length : 0;

  // Custom tone background
  let toneBadgeText = 'Epic Vibe';
  let toneBorderColor = 'var(--color-accent-400)';
  if (campaign?.tone === 'horror') {
    toneBadgeText = 'Horror Vibe';
    toneBorderColor = 'var(--color-danger)';
  } else if (campaign?.tone === 'funny') {
    toneBadgeText = 'Silly/Funny Vibe';
    toneBorderColor = 'var(--color-topaz)';
  } else if (campaign?.tone === 'serious') {
    toneBadgeText = 'Serious/Gritty Vibe';
    toneBorderColor = 'var(--color-sapphire)';
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, var(--color-bg-deep) 0%, var(--color-bg-deepest) 100%)',
      padding: 'var(--space-4)'
    }}>
      <div className="card card--raised animate-fadeInUp" style={{ width: '100%', maxWidth: '480px', border: `1px solid ${toneBorderColor}`, padding: 'var(--space-8)' }}>
        {error ? (
          <div className="text-center">
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}></div>
            <h3 style={{ color: 'var(--color-danger)', marginBottom: 'var(--space-2)' }}>Invite Link Expired</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-6)' }}>{error}</p>
            <button onClick={() => router.push('/dashboard')} className="btn btn--secondary w-full">
              Back to Dashboard
            </button>
          </div>
        ) : campaign ? (
          <div>
            <div className="text-center" style={{ marginBottom: 'var(--space-6)' }}>
              <div style={{ fontSize: '3rem', marginBottom: 'var(--space-2)' }}></div>
              <span className={`badge badge--${campaign.tone}`} style={{ marginBottom: 'var(--space-3)' }}>
                {toneBadgeText}
              </span>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', margin: 'var(--space-1) 0' }}>
                Join {campaign.name}
              </h1>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                You have been invited by <strong>{dmName}</strong> to join their campaign.
              </p>
            </div>

            <div className="card card--glass flex flex-col gap-3" style={{ padding: 'var(--space-4)', marginBottom: 'var(--space-6)', fontSize: 'var(--text-sm)', border: '1px solid var(--color-border)' }}>
              <div className="flex justify-between items-center">
                <span style={{ color: 'var(--color-text-secondary)' }}>Current Party size</span>
                <strong>{currentMembersCount} / {campaign.max_players + 1} players</strong>
              </div>
              <div className="flex justify-between items-center">
                <span style={{ color: 'var(--color-text-secondary)' }}>Tone Vibe</span>
                <span style={{ textTransform: 'capitalize' }}>{campaign.tone}</span>
              </div>
              <div className="flex justify-between items-center">
                <span style={{ color: 'var(--color-text-secondary)' }}>Invite Code</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 'bold', color: 'var(--color-accent-300)' }}>{code.toUpperCase()}</span>
              </div>
            </div>

            <button onClick={handleJoin} className="btn btn--primary w-full btn--lg" disabled={isJoining}>
              {!user ? 'Sign Up to Join Campaign' : isJoining ? 'Entering Tavern...' : 'Pull Up a Chair'}
            </button>

            {!user && (
              <p style={{ textAlign: 'center', fontSize: 'var(--text-xs)', marginTop: 'var(--space-4)', color: 'var(--color-text-tertiary)' }}>
                Already have an account?{' '}
                <Link href={`/login?redirect=/join/${code}`} style={{ color: 'var(--color-accent-300)', fontWeight: 'var(--weight-semibold)' }}>
                  Log In
                </Link>
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
