'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuth } from '@/context/AuthContext';
import { useRealmData } from '@/context/RealmDataContext';
import { MapPin, WorldMapState, parseAzgaarMap, createPinAtCoordinates } from '@realm/shared';
import PinDetailPanel from '@/components/PinDetailPanel';

// Dynamically import the WorldMapViewer to avoid SSR issues with Leaflet's window dependency
const WorldMapViewer = dynamic(() => import('@/components/WorldMapViewer'), { 
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center text-[var(--color-text-secondary)]">Loading Map Engine...</div>
});

export default function CampaignWorldMapPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();
  const { campaigns, worldMaps, setWorldMap, addMapPin, updateMapPin, togglePinReveal } = useRealmData();

  const [activePin, setActivePin] = useState<MapPin | null>(null);
  const [uploading, setUploading] = useState(false);

  const campaign = campaigns.find(c => c.id === id);
  const isDm = campaign?.dm_user_id === user?.id;
  const mapState = worldMaps[id];

  // Protect route
  useEffect(() => {
    if (!user || (!campaign && campaigns.length > 0)) {
      router.push('/dashboard');
    }
  }, [user, campaign, campaigns, router]);

  if (!campaign || !user) return <div className="p-8 text-center text-[var(--color-text-secondary)]">Loading...</div>;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      if (file.name.endsWith('.map')) {
        // Parse Azgaar Map
        const parsedPins = await parseAzgaarMap(file);
        
        alert(`Successfully parsed ${parsedPins.length} locations from Azgaar map! Please upload a companion map image (PNG/JPG) next.`);
        
        const newState: WorldMapState = {
          campaign_id: id,
          map_image_url: null, // Still needs an image
          bounds_x: 2000,
          bounds_y: 1500,
          pins: parsedPins
        };
        setWorldMap(id, newState);
      } else if (file.name.endsWith('.json')) {
        // Parse GeoJSON (like Watabou)
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const geoJson = JSON.parse(event.target?.result as string);
            
            // Try to find bounding box from GeoJSON features to set bounds correctly
            let maxX = 1000;
            let maxY = 1000;
            if (geoJson.features) {
              geoJson.features.forEach((feature: any) => {
                if (feature.geometry && feature.geometry.coordinates) {
                   // Crude bounding box calculation for Watabou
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
              map_image_url: null,
              bounds_x: maxX + 100, // Add padding
              bounds_y: maxY + 100,
              pins: mapState?.pins || [],
              geoJsonData: geoJson
            };
            setWorldMap(id, newState);
            alert("GeoJSON map loaded successfully!");
          } catch (e) {
            console.error(e);
            alert("Invalid JSON file.");
          }
          setUploading(false);
        };
        reader.readAsText(file);
        return; // Wait for onload
      } else if (file.type.startsWith('image/')) {
        // Handle Map Image Upload
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const newState: WorldMapState = {
              campaign_id: id,
              map_image_url: event.target?.result as string,
              bounds_x: img.width,
              bounds_y: img.height,
              pins: mapState?.pins || []
            };
            setWorldMap(id, newState);
            setUploading(false);
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
        return; // wait for onload
      } else {
        alert("Unsupported file format. Please upload an Azgaar .map file or an image (PNG/JPG).");
      }
    } catch (err) {
      console.error(err);
      alert("Error parsing file.");
    }

    setUploading(false);
  };

  const handleMapClick = (x: number, y: number) => {
    if (!isDm) return;
    
    // Create a new pin
    const newPin = createPinAtCoordinates(x, y);
    addMapPin(id, newPin);
    setActivePin(newPin); // Open editor immediately
  };

  const hasMap = !!mapState?.map_image_url || !!mapState?.geoJsonData;

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-white">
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
            <span className="text-xs text-[var(--color-text-secondary)]">DM Controls:</span>
            <label className="btn btn--secondary btn--sm cursor-pointer">
              {uploading ? 'Uploading...' : 'Upload Map / .map / .json'}
              <input type="file" className="hidden" accept="image/*,.map,.json" onChange={handleFileUpload} disabled={uploading} />
            </label>
            <span className="text-xs text-[var(--color-text-secondary)] ml-2 italic">Click anywhere on the map to add a pin</span>
          </div>
        )}
      </header>

      {/* Main Map Area */}
      <main className="flex-1 relative overflow-hidden">
        {!hasMap ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto">
            <div className="text-6xl mb-6">🗺️</div>
            <h2 className="text-2xl font-bold mb-4">No World Map Found</h2>
            {isDm ? (
              <>
                <p className="text-[var(--color-text-secondary)] mb-8">
                  Upload a custom image (PNG/JPG), import an Azgaar <code>.map</code> file, or upload a Watabou <code>.json</code> GeoJSON file to get started.
                </p>
                <label className="btn btn--primary cursor-pointer w-full text-center">
                  {uploading ? 'Processing...' : 'Upload World Map'}
                  <input type="file" className="hidden" accept="image/*,.map,.json" onChange={handleFileUpload} disabled={uploading} />
                </label>
              </>
            ) : (
              <p className="text-[var(--color-text-secondary)]">
                The DM hasn't revealed the world map for this campaign yet.
              </p>
            )}
          </div>
        ) : (
          <>
            <WorldMapViewer 
              mapImageUrl={mapState!.map_image_url!} 
              boundsX={mapState!.bounds_x} 
              boundsY={mapState!.bounds_y} 
              pins={mapState!.pins} 
              isDm={isDm}
              onPinClick={setActivePin}
              onMapClick={handleMapClick}
            />

            {/* Pin Details Sidebar */}
            {activePin && (
              <PinDetailPanel 
                pin={activePin} 
                isDm={isDm} 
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
