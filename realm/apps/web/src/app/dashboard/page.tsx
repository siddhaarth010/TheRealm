'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { useRealmData } from '../../context/RealmDataContext';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { campaigns, joinCampaign, members } = useRealmData();

  const [inviteCode, setInviteCode] = useState('');
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Filter campaigns user belongs to
  const userCampaigns = campaigns.filter(c => 
    members.some(m => m.campaign_id === c.id && m.user_id === user?.id)
  );

  const getCampaignRole = (campaignId: string) => {
    const mem = members.find(m => m.campaign_id === campaignId && m.user_id === user?.id);
    return mem ? mem.role : 'player';
  };

  const getMemberCount = (campaignId: string) => {
    return members.filter(m => m.campaign_id === campaignId).length;
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode) {
      setJoinError('Please enter an invite code.');
      return;
    }
    setJoinError('');
    setIsJoining(true);
    try {
      const campaignId = await joinCampaign(inviteCode);
      setShowJoinModal(false);
      setInviteCode('');
      router.push(`/campaigns/${campaignId}`);
    } catch (err: any) {
      setJoinError(err.message || 'Failed to join campaign.');
    } finally {
      setIsJoining(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-deepest)' }}>
        <div className="card text-center" style={{ maxWidth: '400px' }}>
          <h3>Authentication Required</h3>
          <p style={{ margin: 'var(--space-4) 0' }}>Please log in to view your dashboard.</p>
          <button onClick={() => router.push('/login')} className="btn btn--primary">Go to Login</button>
        </div>
      </div>
    );
  }

  const isDm = user.subscription_tier === 'dm_license';

  return (
    <div className="texture-grain" style={{ minHeight: '100vh', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)' }}>
      {/* Top Navbar */}
      <header style={{
        height: 'var(--topbar-height)',
        background: 'var(--color-bg-deep)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-6)',
        position: 'sticky',
        top: 0,
        zIndex: 'var(--z-sticky)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <span style={{ fontSize: 'var(--text-xl)' }}>️</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-lg)', letterSpacing: '0.05em' }}>REALM</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <Link href="/compendium" className="btn btn--ghost btn--sm" style={{ fontWeight: 'var(--weight-bold)', color: 'var(--color-accent-300)' }}>
            <BookOpen size={16} className="inline mr-2" /> Compendium
          </Link>
          <div className="flex items-center gap-2">
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-accent-600)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'var(--weight-bold)',
              fontSize: 'var(--text-sm)'
            }}>
              {user.display_name.charAt(0).toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>{user.display_name}</span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
                {isDm ? 'Dungeon Master' : 'Adventurer'}
              </span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn--secondary btn--sm">
            Sign Out
          </button>
        </div>
      </header>

      {/* Dashboard Main Area */}
      <main className="container" style={{ padding: 'var(--space-8) var(--space-4)' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-8)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-4xl)', fontWeight: 'var(--weight-bold)', fontFamily: 'var(--font-display)' }}>My Campaigns</h1>
            <p style={{ color: 'var(--color-text-secondary)' }}>Welcome back. Manage your campaigns and character sheets.</p>
          </div>
          
          <div className="flex gap-4">
            <button onClick={() => setShowJoinModal(true)} className="btn btn--secondary">
              Join Campaign
            </button>
            <Link href="/campaigns/create" className="btn btn--primary">
              Create Campaign
            </Link>
          </div>
        </div>

        {/* Campaign List */}
        {userCampaigns.length === 0 ? (
          <div className="card text-center texture-linen" style={{
            padding: 'var(--space-16) var(--space-6)',
            background: 'var(--color-bg-base)',
            border: '1px dashed var(--color-border)'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: 'var(--space-4)' }}></div>
            <h3 style={{ marginBottom: 'var(--space-2)' }}>No Campaigns Found</h3>
            <p style={{ maxWidth: '400px', margin: '0 auto var(--space-6) auto', color: 'var(--color-text-secondary)' }}>
              Get started by creating a new campaign as a Dungeon Master, or join a DM&apos;s campaign using their invite code.
            </p>
            <div className="flex justify-center gap-4">
              <button onClick={() => setShowJoinModal(true)} className="btn btn--secondary btn--lg">
                Enter Invite Code
              </button>
              <Link href="/campaigns/create" className="btn btn--primary btn--lg">
                Create First Campaign
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {userCampaigns.map((c) => {
              const role = getCampaignRole(c.id);
              const membersCount = getMemberCount(c.id);
              
              // Custom gradients for campaign tone
              let themeGradient = 'linear-gradient(135deg, hsl(38, 60%, 25%), hsl(225, 13%, 12%))';
              if (c.tone === 'horror') themeGradient = 'linear-gradient(135deg, hsl(0, 60%, 20%), hsl(225, 13%, 12%))';
              if (c.tone === 'funny') themeGradient = 'linear-gradient(135deg, hsl(45, 60%, 22%), hsl(225, 13%, 12%))';
              if (c.tone === 'serious') themeGradient = 'linear-gradient(135deg, hsl(215, 60%, 22%), hsl(225, 13%, 12%))';

              return (
                <div key={c.id} className="card flex flex-col justify-between texture-linen hover-glow animate-fadeInUp" style={{
                  padding: 0,
                  overflow: 'hidden',
                  background: 'var(--color-bg-base)',
                  border: '1px solid var(--color-border)',
                  minHeight: '260px'
                }}>
                  {/* Card Header Background */}
                  <div style={{
                    height: '100px',
                    background: themeGradient,
                    padding: 'var(--space-4)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}>
                    <span className={`badge badge--${c.tone}`} style={{ alignSelf: 'flex-start' }}>
                      {c.tone}
                    </span>
                    <span className="badge badge--success" style={{
                      position: 'absolute',
                      top: 'var(--space-4)',
                      right: 'var(--space-4)',
                      background: 'hsla(0, 0%, 0%, 0.4)',
                      color: 'var(--color-text-primary)',
                      border: '1px solid var(--color-border)'
                    }}>
                      {role === 'dm' ? 'Dungeon Master' : 'Player'}
                    </span>
                    <h3 style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-xl)',
                      textShadow: '0 2px 4px rgba(0,0,0,0.6)',
                      fontWeight: 'var(--weight-bold)'
                    }}>
                      {c.name}
                    </h3>
                  </div>

                  {/* Card Body */}
                  <div style={{ padding: 'var(--space-5)', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
                      <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-2)' }}>
                        <span>Party Members</span>
                        <strong style={{ color: 'var(--color-text-primary)' }}>{membersCount} / {c.max_players + 1}</strong>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Invite Code</span>
                        <span style={{
                          fontFamily: 'monospace',
                          background: 'var(--color-bg-raised)',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 'var(--text-xs)',
                          border: '1px solid var(--color-border)',
                          fontWeight: 'bold',
                          color: 'var(--color-accent-300)'
                        }}>
                          {c.invite_code}
                        </span>
                      </div>
                    </div>

                    <Link href={`/campaigns/${c.id}`} className="btn btn--primary w-full text-center">
                      Launch Hub
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Join Campaign Modal */}
      {showJoinModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 'var(--z-modal)',
          padding: 'var(--space-4)'
        }}>
          <div className="card card--raised texture-linen animate-fadeInUp" style={{ width: '100%', maxWidth: '400px', border: '1px solid var(--color-border-accent)' }}>
            <h3 style={{ marginBottom: 'var(--space-2)' }}>Join an Adventure</h3>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
              Enter the 6-character code provided by your Dungeon Master to join their campaign lobby.
            </p>

            {joinError && (
              <div className="badge badge--danger" style={{ display: 'block', width: '100%', padding: 'var(--space-2)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-4)', textAlign: 'center', textTransform: 'none' }}>
                {joinError}
              </div>
            )}

            <form onSubmit={handleJoin} className="flex flex-col gap-4">
              <div>
                <label className="label" htmlFor="code">Campaign Invite Code</label>
                <input
                  id="code"
                  type="text"
                  className="input"
                  placeholder="e.g. PHAND1"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  maxLength={6}
                  disabled={isJoining}
                  style={{ textTransform: 'uppercase', textAlign: 'center', fontSize: 'var(--text-lg)', letterSpacing: '0.2em', fontWeight: 'bold' }}
                />
              </div>

              <div className="flex gap-3 justify-end" style={{ marginTop: 'var(--space-2)' }}>
                <button type="button" onClick={() => { setShowJoinModal(false); setJoinError(''); }} className="btn btn--secondary" disabled={isJoining}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={isJoining}>
                  {isJoining ? 'Joining...' : 'Enter Tavern'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    <footer style={{ padding: 'var(--space-4)', textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', borderTop: '1px solid var(--color-border)', marginTop: 'auto' }}>
      <p>
        Built with passion for the TTRPG community. Game content licensed under{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: 'var(--color-accent-400)' }}>
          CC-BY-4.0
        </a>{' '}
        from Wizards of the Coast SRD 5.1.
      </p>
    </footer>
    </div>
  );
}
