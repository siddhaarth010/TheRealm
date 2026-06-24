'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Dices } from 'lucide-react';

export default function DungeonBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;

  const [seed, setSeed] = useState(Math.floor(Math.random() * 99999999).toString());
  const [name, setName] = useState('');
  const [iframeUrl, setIframeUrl] = useState('');

  const generateDungeon = () => {
    // Watabou's One Page Dungeon generator URL params
    let url = `https://watabou.github.io/one-page-dungeon/?seed=${seed}`;
    if (name.trim()) url += `&name=${encodeURIComponent(name.trim())}`;
    setIframeUrl(url);
  };

  useEffect(() => {
    generateDungeon();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const randomizeSeed = () => {
    setSeed(Math.floor(Math.random() * 99999999).toString());
  };

  return (
    <div className="flex h-screen bg-[#111] overflow-hidden text-primary">
      
      <aside className="w-80 border-r border-border flex flex-col h-full flex-shrink-0 z-10 overflow-y-auto" style={{ background: 'var(--color-bg-deep)' }}>
        <div className="p-4 border-b border-border flex items-center justify-between sticky top-0 z-20" style={{ background: 'var(--color-bg-deep)' }}>
          <button 
            onClick={() => router.push(`/campaigns/${campaignId}/dm-toolkit`)}
            className="btn btn--ghost btn--sm p-1"
          >
            ← Back
          </button>
          <h2 className="text-primary" style={{ margin: 0 }}>Dungeon Builder</h2>
        </div>

        <div className="p-6 flex flex-col gap-6">
          <div>
            <label className="block text-sm font-bold text-secondary mb-1">Dungeon Name</label>
            <input 
              type="text" 
              className="input w-full" 
              placeholder="e.g. Tomb of Horrors" 
              value={name} 
              onChange={e => setName(e.target.value)} 
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-secondary mb-1 flex justify-between">
              <span>Seed</span>
              <button onClick={randomizeSeed} className="flex items-center gap-1 transition-colors" style={{ color: 'var(--color-accent-300)' }}><Dices size={14}/> Random</button>
            </label>
            <input 
              type="text" 
              className="input w-full font-mono text-sm" 
              value={seed} 
              onChange={e => setSeed(e.target.value)} 
            />
          </div>

          <button 
            onClick={generateDungeon} 
            className="btn btn--primary w-full py-3 mt-4 text-lg shadow-lg"
          >
            Generate Dungeon
          </button>

          <div className="bg-deep border border-border p-4 rounded-lg mt-4 text-sm text-secondary">
            <p className="mb-2"><strong>Tip:</strong> One Page Dungeons are perfect for zero-prep sessions.</p>
            <p>Save the seed number to load the exact same layout later, or export it as a PDF or image directly from the viewer.</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 relative bg-black flex flex-col">
        {iframeUrl ? (
          <iframe 
            src={iframeUrl} 
            className="block w-full flex-1 border-none"
            title="Watabou Dungeon Generator"
            sandbox="allow-scripts allow-downloads"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-secondary">
            Configure settings and click Generate
          </div>
        )}
      </main>

    </div>
  );
}
