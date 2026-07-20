'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Dices, Save, Upload, CheckCircle, ExternalLink } from 'lucide-react';
import { useRealmData } from '@/context/RealmDataContext';
import { parseSvgToPng, parseWatabouSvg, WorldMapState } from '@realm/shared';

export default function CityBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;
  const { worldMaps, setWorldMap } = useRealmData();
  const mapState = worldMaps[campaignId];

  // Drop zone state
  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [savedToCampaign, setSavedToCampaign] = useState(false);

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

          {/* Divider */}
          <hr style={{ borderColor: 'var(--color-border)', margin: '8px 0' }} />

          {/* Export Instructions */}
          <div style={{
            padding: '12px',
            background: 'rgba(59,130,246,0.06)',
            border: '1px solid rgba(59,130,246,0.12)',
            borderRadius: '8px',
            fontSize: '11px',
            lineHeight: '1.6',
            color: 'rgba(255,255,255,0.5)',
          }}>
            <div style={{ fontWeight: 600, color: '#3b82f6', marginBottom: '4px', fontSize: '12px' }}>
              Save to Campaign
            </div>
            Right-click the map → <strong>Export as SVG</strong>, then drop the file below.
          </div>

          {/* SVG Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
            onDrop={async (e) => {
              e.preventDefault();
              setIsDragging(false);
              const file = e.dataTransfer.files[0];
              if (!file) return;
              setProcessing(true);
              setStatusMsg(null);
              setSavedToCampaign(false);
              try {
                const text = await file.text();
                const imageDataUrl = await parseSvgToPng(text, 2048);
                const img = new Image();
                img.onload = () => {
                  const newState: WorldMapState = {
                    campaign_id: campaignId,
                    map_image_url: mapState?.map_image_url || null,
                    svg_data: mapState?.svg_data || null,
                    bounds_x: mapState?.bounds_x || img.width,
                    bounds_y: mapState?.bounds_y || img.height,
                    pins: mapState?.pins || [],
                    geoJsonData: mapState?.geoJsonData,
                  };
                  // For city maps, we could store as a separate layer in the future.
                  // For now, save as the main map image.
                  setWorldMap(campaignId, { ...newState, map_image_url: imageDataUrl });
                  setStatusMsg('City map saved to campaign!');
                  setSavedToCampaign(true);
                  setProcessing(false);
                };
                img.src = imageDataUrl;
              } catch (err) {
                console.error(err);
                setStatusMsg('Error processing SVG.');
                setProcessing(false);
              }
            }}
            style={{
              padding: '16px',
              border: `2px dashed ${isDragging ? '#c29b62' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: '8px',
              background: isDragging ? 'rgba(194,155,98,0.06)' : 'transparent',
              textAlign: 'center',
              transition: 'all 0.2s ease',
            }}
          >
            <Upload size={20} style={{ color: 'rgba(255,255,255,0.2)', margin: '0 auto 6px' }} />
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
              {processing ? 'Processing...' : 'Drop SVG / Image here'}
            </div>
            <label style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              marginTop: '8px',
              padding: '5px 10px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '5px',
              color: 'rgba(255,255,255,0.4)',
              cursor: 'pointer',
              fontSize: '10px',
            }}>
              Browse
              <input type="file" className="hidden" accept="image/*,.svg" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setProcessing(true);
                setStatusMsg(null);
                setSavedToCampaign(false);
                try {
                  if (file.name.toLowerCase().endsWith('.svg')) {
                    const text = await file.text();
                    const imageDataUrl = await parseSvgToPng(text, 2048);
                    const img = new Image();
                    img.onload = () => {
                      setWorldMap(campaignId, {
                        campaign_id: campaignId,
                        map_image_url: imageDataUrl,
                        svg_data: text,
                        bounds_x: img.width,
                        bounds_y: img.height,
                        pins: mapState?.pins || [],
                        geoJsonData: mapState?.geoJsonData,
                      });
                      setStatusMsg('City SVG saved!');
                      setSavedToCampaign(true);
                      setProcessing(false);
                    };
                    img.src = imageDataUrl;
                  } else {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const img = new Image();
                      img.onload = () => {
                        setWorldMap(campaignId, {
                          campaign_id: campaignId,
                          map_image_url: ev.target?.result as string,
                          svg_data: mapState?.svg_data || null,
                          bounds_x: img.width,
                          bounds_y: img.height,
                          pins: mapState?.pins || [],
                          geoJsonData: mapState?.geoJsonData,
                        });
                        setStatusMsg('Image saved!');
                        setSavedToCampaign(true);
                        setProcessing(false);
                      };
                      img.src = ev.target?.result as string;
                    };
                    reader.readAsDataURL(file);
                  }
                } catch (err) {
                  setStatusMsg('Error processing file.');
                  setProcessing(false);
                }
                e.target.value = '';
              }} disabled={processing} />
            </label>
          </div>

          {/* Status */}
          {statusMsg && (
            <div style={{
              padding: '8px 10px',
              borderRadius: '6px',
              background: savedToCampaign ? 'rgba(34,197,94,0.08)' : 'rgba(245,158,11,0.08)',
              border: `1px solid ${savedToCampaign ? 'rgba(34,197,94,0.2)' : 'rgba(245,158,11,0.2)'}`,
              fontSize: '11px',
              color: savedToCampaign ? '#22c55e' : '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              {savedToCampaign && <CheckCircle size={12} />}
              {statusMsg}
            </div>
          )}

          {savedToCampaign && (
            <button
              onClick={() => router.push(`/campaigns/${campaignId}/map`)}
              className="btn btn--primary w-full"
              style={{ fontSize: '12px', padding: '8px' }}
            >
              View on World Map
            </button>
          )}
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
