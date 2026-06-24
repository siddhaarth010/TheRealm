'use client';

import React from 'react';
import Link from 'next/link';
import { Scale, Skull, Sparkles, Sword } from 'lucide-react';

export default function CompendiumLandingPage() {
  return (
    <div className="animate-fadeInUp">
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text-primary)' }}>
          The Realm Compendium
        </h1>
        <p style={{ fontSize: 'var(--text-md)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)' }}>
          Welcome to the official rules reference, bestiary, and equipment guide for REALM.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        <Link href="/compendium/rules" style={{ textDecoration: 'none' }}>
          <div className="card card--raised texture-linen" style={{ height: '100%', cursor: 'pointer' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--color-accent-300)', display: 'flex', alignItems: 'center', gap: '8px' }}><Scale size={18} /> Rules & Conditions</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
              Understand mechanics like Armor Class, Advantage, and status conditions like Poisoned or Frightened.
            </p>
          </div>
        </Link>
        <Link href="/compendium/monsters" style={{ textDecoration: 'none' }}>
          <div className="card card--raised texture-linen" style={{ height: '100%', cursor: 'pointer' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--color-accent-300)', display: 'flex', alignItems: 'center', gap: '8px' }}><Skull size={18} /> Bestiary</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
              A collection of fearsome creatures and their stat blocks for DMs to deploy in their campaigns.
            </p>
          </div>
        </Link>
        <Link href="/compendium/spells" style={{ textDecoration: 'none' }}>
          <div className="card card--raised texture-linen" style={{ height: '100%', cursor: 'pointer' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--color-accent-300)', display: 'flex', alignItems: 'center', gap: '8px' }}><Sparkles size={18} /> Spells & Magic</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
              Browse the arcane and divine spells available to magic-wielding characters.
            </p>
          </div>
        </Link>
        <Link href="/compendium/items" style={{ textDecoration: 'none' }}>
          <div className="card card--raised texture-linen" style={{ height: '100%', cursor: 'pointer' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--color-accent-300)', display: 'flex', alignItems: 'center', gap: '8px' }}><Sword size={18} /> Equipment</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
              Weapons, armor, and wondrous magical items to reward your adventurers.
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
