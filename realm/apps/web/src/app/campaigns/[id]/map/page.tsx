'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuth } from '@/context/AuthContext';
import { useRealmData } from '@/context/RealmDataContext';
import { MapPin, WorldMapState, parseAzgaarMap, parseSvgToPng, parseWatabouSvg, createPinAtCoordinates, PinCategory } from '@realm/shared';
import PinDetailPanel from '@/components/PinDetailPanel';
import { Upload, Globe, Castle, Map, ExternalLink, FileImage, FileCode, Layers } from 'lucide-react';

// Dynamically import the WorldMapViewer to avoid SSR issues with Leaflet's window dependency
const WorldMapViewer = dynamic(() => import('@/components/WorldMapViewer'), { 
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center text-[var(--color-text-secondary)]">Loading Map Engine...</div>
});

export default function CampaignWorldMapPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();
  const { campaigns, worldMaps, setWorldMap, addMapPin, updateMapPin, togglePinReveal, npcs } = useRealmData();

  const [activePin, setActivePin] = useState<MapPin | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const campaign = campaigns.find(c => c.id === id);
  const isDm = campaign?.dm_user_id === user?.id;
  const mapState = worldMaps[id];

  // Protect route
  useEffect(() => {
    if (!user || (!campaign && campaigns.length > 0)) {
      router.push('/dashboard');
    }
  }, [user, campaign, campaigns, router]);

  // =============================================
  //  File Processing
  // =============================================

  const processFile = async (file: File) => {
    setUploading(true);
    setUploadStatus(null);

    try {
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.map')) {
        // Parse Azgaar .map file
        setUploadStatus('Parsing Azgaar map data...');
        const parsedPins = await parseAzgaarMap(file);
        
        const newState: WorldMapState = {
          campaign_id: id,
          map_image_url: mapState?.map_image_url || null,
          svg_data: mapState?.svg_data || null,
          bounds_x: mapState?.bounds_x || 2000,
          bounds_y: mapState?.bounds_y || 1500,
          pins: [...(mapState?.pins || []), ...parsedPins],
        };
        setWorldMap(id, newState);
        setUploadStatus(`Imported ${parsedPins.length} locations from Azgaar map!${parsedPins.length === 0 ? ' (No burgs found — try exporting as SVG from Azgaar instead)' : ' Upload a companion map image next.'}`);
        
      } else if (fileName.endsWith('.svg')) {
        // Parse SVG file — detect if Watabou or generic
        setUploadStatus('Converting SVG to map image...');
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const svgString = event.target?.result as string;
            
            // Check if this is a Watabou SVG (contains characteristic elements)
            const isWatabou = svgString.includes('watabou') || svgString.includes('Medieval Fantasy');
            
            if (isWatabou) {
              const result = await parseWatabouSvg(svgString);
              const newState: WorldMapState = {
                campaign_id: id,
                map_image_url: result.imageDataUrl,
                svg_data: svgString,
                bounds_x: result.bounds.width,
                bounds_y: result.bounds.height,
                pins: [...(mapState?.pins || []), ...result.features],
              };
              setWorldMap(id, newState);
              setUploadStatus(`Watabou map imported! ${result.features.length} features extracted.`);
            } else {
              // Generic SVG — convert to PNG
              const imageDataUrl = await parseSvgToPng(svgString);
              const img = new Image();
              img.onload = () => {
                const newState: WorldMapState = {
                  campaign_id: id,
                  map_image_url: imageDataUrl,
                  svg_data: svgString,
                  bounds_x: img.width,
                  bounds_y: img.height,
                  pins: mapState?.pins || [],
                };
                setWorldMap(id, newState);
                setUploadStatus('SVG converted and set as world map!');
                setUploading(false);
              };
              img.src = imageDataUrl;
              return;
            }
          } catch (e) {
            console.error(e);
            setUploadStatus('Error processing SVG file. Try exporting again.');
          }
          setUploading(false);
        };
        reader.readAsText(file);
        return;

      } else if (fileName.endsWith('.json')) {
        // Parse GeoJSON (like Watabou)
        setUploadStatus('Parsing GeoJSON data...');
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const geoJson = JSON.parse(event.target?.result as string);
            
            let maxX = 1000;
            let maxY = 1000;
            if (geoJson.features) {
              geoJson.features.forEach((feature: any) => {
                if (feature.geometry && feature.geometry.coordinates) {
                  const coords = feature.geometry.type === 'Polygon' ? feature.geometry.coordinates[0] : [];
                  coords.forEach((coord: number[]) => {
                    if (coord[0] > maxX) maxX = coord[0];
                    if (coord[1] > maxY) maxY = coord[1];
                  });
                }
              });
            }

            const newState: WorldMapState = {
              campaign_id: id,
              map_image_url: mapState?.map_image_url || null,
              svg_data: mapState?.svg_data || null,
              bounds_x: maxX + 100,
              bounds_y: maxY + 100,
              pins: mapState?.pins || [],
              geoJsonData: geoJson,
            };
            setWorldMap(id, newState);
            setUploadStatus('GeoJSON map loaded successfully!');
          } catch (e) {
            console.error(e);
            setUploadStatus('Invalid JSON file.');
          }
          setUploading(false);
        };
        reader.readAsText(file);
        return;

      } else if (file.type.startsWith('image/')) {
        // Handle Map Image Upload
        setUploadStatus('Processing image...');
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const newState: WorldMapState = {
              campaign_id: id,
              map_image_url: event.target?.result as string,
              svg_data: mapState?.svg_data || null,
              bounds_x: img.width,
              bounds_y: img.height,
              pins: mapState?.pins || [],
              geoJsonData: mapState?.geoJsonData,
            };
            setWorldMap(id, newState);
            setUploadStatus('Map image uploaded!');
            setUploading(false);
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
        return;

      } else {
        setUploadStatus('Unsupported file format. Supported: PNG, JPG, SVG, .map, .json');
      }
    } catch (err) {
      console.error(err);
      setUploadStatus('Error processing file.');
    }

    setUploading(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
    // Reset the input so the same file can be re-uploaded
    e.target.value = '';
  };

  // =============================================
  //  Drag & Drop
  // =============================================

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isDm) setIsDragging(true);
  }, [isDm]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (!isDm) return;
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  }, [isDm, id, mapState]);

  // =============================================
  //  Map Interactions
  // =============================================

  const handleMapClick = (x: number, y: number) => {
    if (!isDm) return;
    const newPin = createPinAtCoordinates(x, y);
    addMapPin(id, newPin);
    setActivePin(newPin);
  };

  if (!campaign || !user) return <div className="p-8 text-center text-[var(--color-text-secondary)]">Loading...</div>;

  const hasMap = !!mapState?.map_image_url || !!mapState?.geoJsonData || !!mapState?.svg_data;

  return (
    <div 
      className="flex flex-col h-screen bg-[#0a0a0a] text-white"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      ref={dropRef}
    >
      {/* Top Header */}
      <header className="h-14 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)] flex items-center justify-between px-6 shrink-0" style={{ zIndex: 'var(--z-header)' }}>
        <div className="flex items-center gap-4">
          <Link href={`/campaigns/${id}`} className="text-[var(--color-text-secondary)] hover:text-white flex items-center gap-2">
            <span>←</span> Back to Hub
          </Link>
          <div className="h-4 w-px bg-[var(--color-border)]"></div>
          <h1 className="font-bold text-lg">{campaign.name} <span className="text-[var(--color-text-secondary)] font-normal ml-2">World Map</span></h1>
        </div>
        
        {isDm && (
          <div className="flex items-center gap-3">
            {/* Upload Status */}
            {uploadStatus && (
              <span className="text-xs px-3 py-1 rounded-md" style={{
                background: uploadStatus.includes('Error') || uploadStatus.includes('Unsupported') 
                  ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
                color: uploadStatus.includes('Error') || uploadStatus.includes('Unsupported')
                  ? '#ef4444' : '#22c55e',
                border: `1px solid ${uploadStatus.includes('Error') || uploadStatus.includes('Unsupported') ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'}`,
              }}>
                {uploadStatus}
              </span>
            )}

            <label className="btn btn--secondary btn--sm cursor-pointer flex items-center gap-2">
              <Upload size={14} />
              {uploading ? 'Processing...' : 'Upload Map'}
              <input type="file" className="hidden" accept="image/*,.map,.json,.svg" onChange={handleFileUpload} disabled={uploading} />
            </label>
            
            {/* Quick links to generators */}
            <Link 
              href={`/campaigns/${id}/dm-toolkit/world`} 
              className="btn btn--ghost btn--sm flex items-center gap-1" 
              style={{ color: 'var(--color-accent-300)', fontSize: '11px' }}
            >
              <Globe size={12} /> Generators
            </Link>

            <span className="text-xs text-[var(--color-text-secondary)] ml-1 italic">Click map to pin</span>
          </div>
        )}
      </header>

      {/* Main Map Area */}
      <main className="flex-1 min-h-0 relative overflow-hidden">
        {/* Drag & Drop Overlay */}
        {isDragging && isDm && (
          <div style={{
            position: 'absolute',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(10, 10, 20, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            border: '3px dashed rgba(194,155,98,0.5)',
            borderRadius: '8px',
            margin: '8px',
            pointerEvents: 'none',
          }}>
            <Upload size={48} style={{ color: '#c29b62', opacity: 0.8 }} />
            <div style={{ color: '#c29b62', fontSize: '20px', fontWeight: 600 }}>Drop Map File Here</div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
              Supports PNG, JPG, SVG, Azgaar .map, GeoJSON .json
            </div>
          </div>
        )}

        {!hasMap ? (
          /* =================== EMPTY STATE =================== */
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
            <div style={{ maxWidth: '680px', width: '100%', textAlign: 'center' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px', opacity: 0.6 }}>🗺️</div>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>No World Map Yet</h2>
              
              {isDm ? (
                <>
                  <p style={{ color: 'rgba(255,255,255,0.45)', marginBottom: '32px', maxWidth: '480px', margin: '0 auto 32px' }}>
                    Upload a map image, import from a generator, or drag-and-drop a file to get started.
                  </p>

                  {/* Upload Button */}
                  <label style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '14px 28px',
                    background: 'linear-gradient(135deg, rgba(194,155,98,0.3), rgba(194,155,98,0.15))',
                    border: '1px solid rgba(194,155,98,0.3)',
                    borderRadius: '10px',
                    color: '#c29b62',
                    fontSize: '15px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginBottom: '32px',
                    transition: 'all 0.2s ease',
                  }}>
                    <Upload size={18} />
                    {uploading ? 'Processing...' : 'Upload World Map'}
                    <input type="file" className="hidden" accept="image/*,.map,.json,.svg" onChange={handleFileUpload} disabled={uploading} />
                  </label>

                  {/* Format Cards */}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(4, 1fr)', 
                    gap: '12px', 
                    marginTop: '16px' 
                  }}>
                    {[
                      { icon: <FileImage size={20} />, label: 'Images', desc: 'PNG, JPG, WebP', color: '#3b82f6' },
                      { icon: <FileCode size={20} />, label: 'SVG', desc: 'Azgaar, Watabou', color: '#22c55e' },
                      { icon: <Layers size={20} />, label: '.map', desc: 'Azgaar export', color: '#f59e0b' },
                      { icon: <Map size={20} />, label: 'GeoJSON', desc: 'Watabou JSON', color: '#a855f7' },
                    ].map(fmt => (
                      <div key={fmt.label} style={{
                        padding: '16px 12px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                      }}>
                        <div style={{ color: fmt.color, opacity: 0.7 }}>{fmt.icon}</div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>{fmt.label}</div>
                        <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>{fmt.desc}</div>
                      </div>
                    ))}
                  </div>

                  {/* Generator Links */}
                  <div style={{ 
                    marginTop: '24px', 
                    padding: '16px', 
                    background: 'rgba(255,255,255,0.02)', 
                    border: '1px solid rgba(255,255,255,0.06)', 
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '16px',
                  }}>
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.3)' }}>Generate from:</span>
                    <Link 
                      href={`/campaigns/${id}/dm-toolkit/world`}
                      style={{ 
                        display: 'flex', alignItems: 'center', gap: '4px',
                        fontSize: '12px', color: '#3b82f6', textDecoration: 'none' 
                      }}
                    >
                      <Globe size={12} /> World Builder <ExternalLink size={10} />
                    </Link>
                    <Link 
                      href={`/campaigns/${id}/dm-toolkit/city`}
                      style={{ 
                        display: 'flex', alignItems: 'center', gap: '4px',
                        fontSize: '12px', color: '#f59e0b', textDecoration: 'none' 
                      }}
                    >
                      <Castle size={12} /> City Builder <ExternalLink size={10} />
                    </Link>
                    <Link 
                      href={`/campaigns/${id}/dm-toolkit/dungeon`}
                      style={{ 
                        display: 'flex', alignItems: 'center', gap: '4px',
                        fontSize: '12px', color: '#78716c', textDecoration: 'none' 
                      }}
                    >
                      <Map size={12} /> Dungeon Builder <ExternalLink size={10} />
                    </Link>
                  </div>
                </>
              ) : (
                <p style={{ color: 'rgba(255,255,255,0.45)' }}>
                  The DM hasn't revealed the world map for this campaign yet.
                </p>
              )}
            </div>
          </div>
        ) : (
          <>
            <WorldMapViewer 
              mapImageUrl={mapState!.map_image_url} 
              svgDataUrl={mapState!.svg_data}
              boundsX={mapState!.bounds_x} 
              boundsY={mapState!.bounds_y} 
              pins={mapState!.pins} 
              geoJsonData={mapState!.geoJsonData}
              isDm={isDm}
              onPinClick={setActivePin}
              onMapClick={handleMapClick}
            />

            {/* Pin Details Sidebar */}
            {activePin && (
              <PinDetailPanel 
                pin={activePin} 
                isDm={isDm} 
                npcs={npcs?.filter(n => n.campaign_id === id) || []}
                onClose={() => setActivePin(null)} 
                onUpdate={(updated) => {
                  updateMapPin(id, updated);
                  setActivePin(updated);
                }}
                onToggleReveal={(isRevealed) => {
                  togglePinReveal(id, activePin.id, isRevealed);
                  setActivePin(p => p ? { ...p, is_revealed: isRevealed } : null);
                }}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
