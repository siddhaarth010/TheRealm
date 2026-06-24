'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

export default function CompendiumLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { name: 'Introduction', path: '/compendium' },
    { name: 'Rules & Conditions', path: '/compendium/rules' },
    { name: 'Bestiary', path: '/compendium/monsters' },
    { name: 'Spells & Magic', path: '/compendium/spells' },
    { name: 'Equipment', path: '/compendium/items' },
  ];

  return (
    <div className="texture-grain" style={{ minHeight: '100vh', background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)', display: 'flex', flexDirection: 'column' }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <button onClick={() => router.push('/dashboard')} className="btn btn--secondary btn--sm">
            Dashboard
          </button>
          <span style={{ height: '20px', width: '1px', background: 'var(--color-border)' }} />
          <h2 style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-bold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span><BookOpen size={16} /></span> Compendium
          </h2>
        </div>
      </header>

      {/* Main Content Area */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Sidebar */}
        <aside style={{
          width: '260px',
          background: 'var(--color-bg-deep)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          padding: 'var(--space-4)',
          gap: 'var(--space-2)',
          overflowY: 'auto'
        }} className="hide-mobile">
          <div style={{ marginBottom: 'var(--space-4)', padding: '0 var(--space-2)' }}>
            <h3 style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contents</h3>
          </div>
          {navItems.map(item => {
            const isActive = pathname === item.path;
            return (
              <Link 
                key={item.path} 
                href={item.path}
                className={`btn w-full justify-start ${isActive ? 'btn--primary' : 'btn--ghost'}`}
              >
                {item.name}
              </Link>
            );
          })}
        </aside>

        {/* Page Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-8)' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
