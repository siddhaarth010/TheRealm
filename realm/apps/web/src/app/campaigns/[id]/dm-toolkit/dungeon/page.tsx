'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Dices, Upload, CheckCircle } from 'lucide-react';
import { useRealmData } from '@/context/RealmDataContext';
import { parseSvgToPng, WorldMapState } from '@realm/shared';

export default function DungeonBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;
  const { worldMaps, setWorldMap } = useRealmData();
  const mapState = worldMaps[campaignId];

  const [seed, setSeed] = useState(Math.floor(Math.random() * 99999999).toString());
  const [name, setName] = useState('');
  const [iframeUrl, setIframeUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [savedToCampaign, setSavedToCampaign] = useState(false);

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

          {/* Divider */}
          <hr style={{ borderColor: 'var(--color-border)', margin: '4px 0' }} />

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
            Right-click the dungeon → <strong>Save Image As</strong>, or export SVG and drop below.
          </div>

          {/* SVG/Image Drop Zone */}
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
                    setStatusMsg('Dungeon saved to campaign!');
                    setSavedToCampaign(true);
                    setProcessing(false);
                  };
                  img.src = imageDataUrl;
                } else if (file.type.startsWith('image/')) {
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
                      setStatusMsg('Dungeon image saved!');
                      setSavedToCampaign(true);
                      setProcessing(false);
                    };
                    img.src = ev.target?.result as string;
                  };
                  reader.readAsDataURL(file);
                } else {
                  setStatusMsg('Drop an image or SVG file.');
                  setProcessing(false);
                }
              } catch (err) {
                setStatusMsg('Error processing file.');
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
                      setStatusMsg('Dungeon SVG saved!');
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
