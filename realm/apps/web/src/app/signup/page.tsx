'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName || !email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      await signup(email, displayName);
      router.push('/onboarding');
    } catch (err: any) {
      setError(err.message || 'Signup failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDiscordSignup = async () => {
    setIsSubmitting(true);
    try {
      await signup('discord_adventurer@realm.gg', 'Discord Hero');
      router.push('/onboarding');
    } catch (err: any) {
      setError('Discord registration failed.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="texture-grain" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, var(--color-bg-deep) 0%, var(--color-bg-deepest) 100%)',
      padding: 'var(--space-4)'
    }}>
      <div className="card card--raised texture-linen animate-fadeInUp" style={{ width: '100%', maxWidth: '440px', border: '1px solid var(--color-border-accent)' }}>
        <div className="text-center" style={{ marginBottom: 'var(--space-6)' }}>
          <div style={{ fontSize: 'var(--text-3xl)', marginBottom: 'var(--space-1)' }}>️</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', letterSpacing: '0.05em' }}>Create Account</h1>
          <p style={{ fontFamily: 'var(--font-ui)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>Join the ultimate unified platform for tabletop adventures</p>
        </div>

        {error && (
          <div className="badge badge--danger" style={{ display: 'block', width: '100%', padding: 'var(--space-3)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)', textAlign: 'center', textTransform: 'none' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="label" htmlFor="displayName">Display Name</label>
            <input
              id="displayName"
              type="text"
              className="input"
              placeholder="e.g. Mia the Fighter"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={isSubmitting}
              autoComplete="username"
            />
          </div>

          <div>
            <label className="label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="e.g. adventuring@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              autoComplete="email"
            />
          </div>

          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="btn btn--primary w-full btn--lg" style={{ marginTop: 'var(--space-2)' }} disabled={isSubmitting}>
            {isSubmitting ? 'Creating Account...' : 'Begin Journey'}
          </button>
        </form>

        <div style={{ position: 'relative', margin: 'var(--space-6) 0', textAlign: 'center' }}>
          <div style={{ position: 'absolute', top: '50%', left: '0', right: '0', height: '1px', background: 'var(--color-border)' }} />
          <span style={{ position: 'relative', background: 'var(--color-bg-raised)', padding: '0 var(--space-4)', fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', textTransform: 'uppercase' }}>
            Or Join With
          </span>
        </div>

        <button
          onClick={handleDiscordSignup}
          className="btn btn--secondary w-full btn--lg flex items-center justify-center gap-2"
          style={{ border: '1px solid hsl(235, 86%, 65%)', background: 'transparent', color: 'var(--color-text-primary)' }}
          disabled={isSubmitting}
        >
          <svg width="20" height="20" viewBox="0 0 127.14 96.36" fill="currentColor" style={{ color: 'hsl(235, 86%, 65%)' }}>
            <path d="M107.7,8.07A105.15,105.15,0,0,0,77.26,0a77.19,77.19,0,0,0-3.3,6.83A96.67,96.67,0,0,0,53.22,6.83,77.19,77.19,0,0,0,49.88,0,105.15,105.15,0,0,0,19.44,8.07C3.66,31.58-1.86,54.65,1,77.53A105.73,105.73,0,0,0,32,96.36a77.7,77.7,0,0,0,6.63-10.85,68.43,68.43,0,0,1-10.5-5c.88-.65,1.72-1.34,2.51-2a75.58,75.58,0,0,0,73,0c.79.71,1.63,1.4,2.51,2a68.43,68.43,0,0,1-10.5,5A77.7,77.7,0,0,0,102.14,96.36a105.73,105.73,0,0,0,31-18.83C130.66,50.22,125.05,27.35,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53S36.18,40.36,42.45,40.36,53.88,46,53.88,53,48.72,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.24,60,73.24,53S78.41,40.36,84.69,40.36,96.12,46,96.12,53,91,65.69,84.69,65.69Z"/>
          </svg>
          Discord OAuth
        </button>

        <p style={{ textAlign: 'center', fontSize: 'var(--text-sm)', marginTop: 'var(--space-6)', color: 'var(--color-text-secondary)' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: 'var(--color-accent-300)', fontWeight: 'var(--weight-semibold)' }}>
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
