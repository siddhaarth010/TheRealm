'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Dices, Save } from 'lucide-react';

export default function CityBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;

  // Generator State
  const [seed, setSeed] = useState(Math.floor(Math.random() * 99999999).toString());
  const [name, setName] = useState('');
  const [size, setSize] = useState(15);
  const [hasRiver, setHasRiver] = useState(true);
  const [hasCoast, setHasCoast] = useState(false);
  const [hasWalls, setHasWalls] = useState(true);
  const [hasCitadel, setHasCitadel] = useState(true);
  const [hasPlaza, setHasPlaza] = useState(true);
  const [hasTemple, setHasTemple] = useState(true);
  const [hasShantytown, setHasShantytown] = useState(false);

  // Constructed iframe URL
  const [iframeUrl, setIframeUrl] = useState('');

  const generateCity = () => {
    let url = `https://watabou.github.io/city-generator/?seed=${seed}&size=${size}&river=${hasRiver?1:0}&coast=${hasCoast?1:0}&walls=${hasWalls?1:0}&citadel=${hasCitadel?1:0}&plaza=${hasPlaza?1:0}&temple=${hasTemple?1:0}&shantytown=${hasShantytown?1:0}`;
    if (name.trim()) url += `&name=${encodeURIComponent(name.trim())}`;
    
    // Some versions of watabou need continuous=0 or similar for iframes, but usually this is fine.
    setIframeUrl(url);
  };

  // Generate on mount
  useEffect(() => {
    generateCity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const randomizeSeed = () => {
    setSeed(Math.floor(Math.random() * 99999999).toString());
  };

  return (
    <div className="flex h-screen bg-[#111] overflow-hidden text-primary">
      
      {/* Sidebar Controls */}
      <aside className="w-80 border-r border-border flex flex-col h-full flex-shrink-0 z-10 overflow-y-auto" style={{ background: 'var(--color-bg-deep)' }}>
        <div className="p-4 border-b border-border flex items-center justify-between sticky top-0 z-20" style={{ background: 'var(--color-bg-deep)' }}>
          <button 
            onClick={() => router.push(`/campaigns/${campaignId}/dm-toolkit`)}
            className="btn btn--ghost btn--sm p-1"
          >
            ← Back
          </button>
          <h2 className="text-primary" style={{ margin: 0 }}>City Builder</h2>
        </div>

        <div className="p-6 flex flex-col gap-6">
          {/* Main Controls */}
          <div>
            <label className="block text-sm font-bold text-secondary mb-1">City Name (Optional)</label>
            <input 
              type="text" 
              className="input w-full" 
              placeholder="e.g. Neverwinter" 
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

          <div>
            <label className="block text-sm font-bold text-secondary mb-1 flex justify-between">
              <span>Size ({size})</span>
            </label>
            <input 
              type="range" 
              min="4" max="100" 
              className="w-full accent-[var(--color-accent-400)]" 
              value={size} 
              onChange={e => setSize(parseInt(e.target.value))} 
            />
            <div className="flex justify-between text-[10px] text-tertiary mt-1">
              <span>Village</span>
              <span>Town</span>
              <span>City</span>
              <span>Metropolis</span>
            </div>
          </div>

          <hr className="border-border" />

          {/* Features Toggles */}
          <div className="space-y-3">
            <h3 className="font-bold text-secondary uppercase tracking-wider text-xs">Features</h3>
            
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">River</span>
              <input type="checkbox" checked={hasRiver} onChange={e => setHasRiver(e.target.checked)} className="rounded border-gray-600 bg-gray-700 accent-[var(--color-accent-400)] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Coast</span>
              <input type="checkbox" checked={hasCoast} onChange={e => setHasCoast(e.target.checked)} className="rounded border-gray-600 bg-gray-700 accent-[var(--color-accent-400)] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">City Walls</span>
              <input type="checkbox" checked={hasWalls} onChange={e => setHasWalls(e.target.checked)} className="rounded border-gray-600 bg-gray-700 accent-[var(--color-accent-400)] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Citadel / Castle</span>
              <input type="checkbox" checked={hasCitadel} onChange={e => setHasCitadel(e.target.checked)} className="rounded border-gray-600 bg-gray-700 accent-[var(--color-accent-400)] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Plaza</span>
              <input type="checkbox" checked={hasPlaza} onChange={e => setHasPlaza(e.target.checked)} className="rounded border-gray-600 bg-gray-700 accent-[var(--color-accent-400)] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Temple</span>
              <input type="checkbox" checked={hasTemple} onChange={e => setHasTemple(e.target.checked)} className="rounded border-gray-600 bg-gray-700 accent-[var(--color-accent-400)] w-4 h-4" />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm">Shantytown</span>
              <input type="checkbox" checked={hasShantytown} onChange={e => setHasShantytown(e.target.checked)} className="rounded border-gray-600 bg-gray-700 accent-[var(--color-accent-400)] w-4 h-4" />
            </label>
          </div>

          <button 
            onClick={generateCity} 
            className="btn btn--primary w-full py-3 mt-4 text-lg shadow-lg"
          >
            Generate City
          </button>
          
          <div className="text-xs text-tertiary text-center mt-2">
            Save this seed to load this exact city again.
          </div>
        </div>
      </aside>

      {/* iframe Container */}
      <main className="flex-1 relative bg-black flex flex-col">
        {iframeUrl ? (
          <iframe 
            src={iframeUrl} 
            className="block w-full flex-1 border-none"
            title="Watabou City Generator"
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
