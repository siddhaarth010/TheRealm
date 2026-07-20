import React from 'react';
import Link from 'next/link';
import { getAllRules } from '@/lib/rules';
import RulesBrowser from './RulesBrowser';

export default async function RulesPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const rules = await getAllRules();

  return (
    <div className="texture-grain flex flex-col h-screen" style={{ background: 'var(--color-bg-deepest)', color: 'var(--color-text-primary)' }}>
      <header className="h-14 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] flex items-center justify-between px-6 shrink-0" style={{ zIndex: 'var(--z-header)' }}>
        <div className="flex items-center gap-4">
          <Link href={`/campaigns/${resolvedParams.id}`} className="text-[var(--color-text-secondary)] hover:text-white flex items-center gap-2">
            <span>←</span> Back to Hub
          </Link>
          <div className="h-4 w-px bg-[var(--color-border)]"></div>
          <h2 className="font-bold text-lg m-0 leading-none">Rules Reference</h2>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto min-h-0 p-8">
        <div className="max-w-4xl mx-auto">
          <RulesBrowser initialRules={rules} />
        </div>
      </main>
    </div>
  );
}
