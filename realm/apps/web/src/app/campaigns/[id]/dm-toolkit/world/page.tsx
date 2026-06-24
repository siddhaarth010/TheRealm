'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function WorldBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;

  return (
    <div className="flex flex-col h-screen bg-[#111]">
      <header style={{
        height: 'var(--topbar-height)',
        background: 'var(--color-bg-deep)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-6)',
        flexShrink: 0
      }}>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push(`/campaigns/${campaignId}/dm-toolkit`)}
            className="btn btn--ghost btn--sm"
          >
            ← Back to Toolkit
          </button>
          <h1 className="text-primary" style={{ margin: 0 }}>Azgaar's Fantasy Map Generator</h1>
        </div>
        <div className="text-[var(--text-xs)] text-tertiary flex items-center gap-2">
          <span>Powered by Azgaar</span>
          <a href="https://github.com/Azgaar/Fantasy-Map-Generator" target="_blank" rel="noreferrer" className="hover:underline" style={{ color: 'var(--color-accent-400)' }}>GitHub</a>
        </div>
      </header>

      {/* 
        Azgaar's FMG allows downloading the generated .map file directly from the iframe.
        The user can use the "Save" menu inside the generator to save it locally.
      */}
      <div className="flex-1 w-full bg-black flex flex-col">
        <iframe 
          src="https://azgaar.github.io/Fantasy-Map-Generator/" 
          className="block w-full flex-1 border-none"
          title="Azgaar Fantasy Map Generator"
          allow="fullscreen; clipboard-read; clipboard-write; downloads"
        />
      </div>
    </div>
  );
}
