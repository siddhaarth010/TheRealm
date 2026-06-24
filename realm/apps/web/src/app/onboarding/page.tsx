'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function OnboardingPage() {
  const router = useRouter();
  const { updateRole, user } = useAuth();
  const [selectedRole, setSelectedRole] = useState<'dm' | 'player' | null>(null);

  const handleSelect = (role: 'dm' | 'player') => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (!selectedRole) return;
    updateRole(selectedRole);
    router.push('/dashboard');
  };

  if (!user) {
    // Graceful fallback if hit directly without active session
    return (
      <div className="texture-grain" style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg-deepest)',
        padding: 'var(--space-4)'
      }}>
        <div className="card text-center texture-linen" style={{ maxWidth: '400px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', marginBottom: 'var(--space-2)' }}>Session Required</h3>
          <p style={{ fontFamily: 'var(--font-ui)', color: 'var(--color-text-secondary)', margin: 'var(--space-4) 0' }}>Please log in or sign up first to set up your account.</p>
          <button onClick={() => router.push('/login')} className="btn btn--primary">Go to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="texture-grain" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, var(--color-bg-deep) 0%, var(--color-bg-deepest) 100%)',
      padding: 'var(--space-4)'
    }}>
      <div className="card card--raised texture-linen animate-fadeInUp" style={{ width: '100%', maxWidth: '640px', border: '1px solid var(--color-border)' }}>
        <div className="text-center" style={{ marginBottom: 'var(--space-8)' }}>
          <span className="badge badge--accent" style={{ marginBottom: 'var(--space-2)' }}>Onboarding</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', marginBottom: 'var(--space-2)' }}>
            Choose Your Path, {user.display_name}
          </h1>
          <p style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--text-base)', color: 'var(--color-text-secondary)', maxWidth: '480px', margin: '0 auto' }}>
            Are you planning to run games for your friends, or joining as a player? Select your primary role to customize your layout.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6" style={{ marginBottom: 'var(--space-8)' }}>
          {/* DM Card */}
          <div
            onClick={() => handleSelect('dm')}
            className="card card--glass flex flex-col gap-3 items-center text-center cursor-pointer"
            style={{
              padding: 'var(--space-6)',
              border: selectedRole === 'dm' ? '2px solid var(--color-accent-400)' : '1px solid var(--color-border)',
              boxShadow: selectedRole === 'dm' ? 'var(--shadow-glow)' : 'none',
              transform: selectedRole === 'dm' ? 'scale(1.02)' : 'none',
              transition: 'all var(--transition-base)',
              cursor: 'pointer'
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-2)' }}></div>
            <h3 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)' }}>Dungeon Master</h3>
            <span className="badge badge--accent">Campaign Creator</span>
            <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>
              The narrator, storyteller, and physics engine. We will guide you step-by-step through setting up campaigns, maps, and rules.
            </p>
          </div>

          {/* Player Card */}
          <div
            onClick={() => handleSelect('player')}
            className="card card--glass flex flex-col gap-3 items-center text-center cursor-pointer"
            style={{
              padding: 'var(--space-6)',
              border: selectedRole === 'player' ? '2px solid var(--color-accent-400)' : '1px solid var(--color-border)',
              boxShadow: selectedRole === 'player' ? 'var(--shadow-glow)' : 'none',
              transform: selectedRole === 'player' ? 'scale(1.02)' : 'none',
              transition: 'all var(--transition-base)',
              cursor: 'pointer'
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-2)' }}>️</div>
            <h3 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)' }}>Adventurer</h3>
            <span className="badge badge--homebrew">Party Member</span>
            <p style={{ fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>
              Control a single hero. Answer a quick personality quiz to build your character sheet, and rolling dice immediately.
            </p>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
            * You can switch roles or upgrade to a DM license anytime in your settings.
          </p>
          <button
            onClick={handleContinue}
            disabled={!selectedRole}
            className="btn btn--primary btn--lg"
            style={{ minWidth: '160px', opacity: selectedRole ? 1 : 0.5 }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
