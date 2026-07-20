'use client';

import React, { useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useRealmData } from '@/context/RealmDataContext';
import { parseAzgaarMap, parseSvgToPng, WorldMapState } from '@realm/shared';
import { Upload, Save, ExternalLink, CheckCircle } from 'lucide-react';

export default function WorldBuilderPage() {
  const router = useRouter();
  const params = useParams();
  const campaignId = params.id as string;
  const { worldMaps, setWorldMap } = useRealmData();

  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [savedToCampaign, setSavedToCampaign] = useState(false);

  const mapState = worldMaps[campaignId];

  const processFile = async (file: File) => {
    setProcessing(true);
    setStatusMsg(null);
    setSavedToCampaign(false);

    try {
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.svg')) {
        setStatusMsg('Converting SVG to high-res map image...');
        const text = await file.text();
        const imageDataUrl = await parseSvgToPng(text, 2048);
        
        const img = new Image();
        img.onload = () => {
          const newState: WorldMapState = {
            campaign_id: campaignId,
            map_image_url: imageDataUrl,
            svg_data: text,
            bounds_x: img.width,
            bounds_y: img.height,
            pins: mapState?.pins || [],
            geoJsonData: mapState?.geoJsonData,
          };
          setWorldMap(campaignId, newState);
          setStatusMsg('SVG converted and saved to campaign world map!');
          setSavedToCampaign(true);
          setProcessing(false);
        };
        img.src = imageDataUrl;
        return;

      } else if (fileName.endsWith('.map')) {
        setStatusMsg('Parsing Azgaar .map file...');
        const parsedPins = await parseAzgaarMap(file);
        
        const newState: WorldMapState = {
          campaign_id: campaignId,
          map_image_url: mapState?.map_image_url || null,
          svg_data: mapState?.svg_data || null,
          bounds_x: mapState?.bounds_x || 2000,
          bounds_y: mapState?.bounds_y || 1500,
          pins: [...(mapState?.pins || []), ...parsedPins],
          geoJsonData: mapState?.geoJsonData,
        };
        setWorldMap(campaignId, newState);
        setStatusMsg(`Imported ${parsedPins.length} locations! ${parsedPins.length === 0 ? 'Try exporting as SVG for best results.' : 'Upload a companion image next.'}`);
        setSavedToCampaign(parsedPins.length > 0);

      } else if (file.type.startsWith('image/')) {
        setStatusMsg('Processing image...');
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const newState: WorldMapState = {
              campaign_id: campaignId,
              map_image_url: event.target?.result as string,
              svg_data: mapState?.svg_data || null,
              bounds_x: img.width,
              bounds_y: img.height,
              pins: mapState?.pins || [],
              geoJsonData: mapState?.geoJsonData,
            };
            setWorldMap(campaignId, newState);
            setStatusMsg('Image saved to campaign world map!');
            setSavedToCampaign(true);
            setProcessing(false);
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
        return;

      } else {
        setStatusMsg('Unsupported format. Use SVG, .map, PNG, or JPG.');
      }
    } catch (err) {
      console.error(err);
      setStatusMsg('Error processing file.');
    }
    setProcessing(false);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) await processFile(files[0]);
  }, [campaignId, mapState]);

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
    e.target.value = '';
  };

  return (
    <div className="flex h-screen bg-[#111] overflow-hidden">
      {/* Left Panel — Instructions + Drop Zone */}
      <aside style={{
        width: '340px',
        background: 'var(--color-bg-deep)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'auto',
      }}>
        {/* Header */}
        <div style={{
          padding: '16px',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          position: 'sticky',
          top: 0,
          background: 'var(--color-bg-deep)',
          zIndex: 10,
        }}>
          <button 
            onClick={() => router.push(`/campaigns/${campaignId}/dm-toolkit`)}
            className="btn btn--ghost btn--sm"
          >
            ← Back
          </button>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '16px' }}>World Builder</h2>
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Instructions */}
          <div style={{
            padding: '14px',
            background: 'rgba(59,130,246,0.06)',
            border: '1px solid rgba(59,130,246,0.12)',
            borderRadius: '10px',
            fontSize: '12px',
            lineHeight: '1.7',
            color: 'rgba(255,255,255,0.6)',
          }}>
            <div style={{ fontWeight: 600, color: '#3b82f6', marginBottom: '8px', fontSize: '13px' }}>
              How to Export from Azgaar
            </div>
            <ol style={{ paddingLeft: '16px', margin: 0 }}>
              <li>Generate your world in the iframe →</li>
              <li>Click <strong>File → Export as SVG</strong></li>
              <li>Save the SVG file to your computer</li>
              <li>Drag it onto the drop zone below</li>
            </ol>
            <div style={{ 
              marginTop: '10px', 
              padding: '8px', 
              background: 'rgba(245,158,11,0.08)', 
              borderRadius: '6px',
              color: 'rgba(245,158,11,0.8)',
              fontSize: '11px',
            }}>
              💡 <strong>SVG</strong> gives the best quality. The <code>.map</code> format extracts city data but requires a companion image.
            </div>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            style={{
              padding: '24px 16px',
              border: `2px dashed ${isDragging ? '#c29b62' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: '10px',
              background: isDragging ? 'rgba(194,155,98,0.08)' : 'rgba(255,255,255,0.02)',
              textAlign: 'center',
              transition: 'all 0.2s ease',
              cursor: 'pointer',
            }}
          >
            <Upload size={28} style={{ color: isDragging ? '#c29b62' : 'rgba(255,255,255,0.2)', margin: '0 auto 10px' }} />
            <div style={{ fontSize: '13px', fontWeight: 500, color: isDragging ? '#c29b62' : 'rgba(255,255,255,0.4)' }}>
              {processing ? 'Processing...' : 'Drop SVG / .map / Image here'}
            </div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', marginTop: '6px' }}>
              or click below to browse
            </div>
            <label style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '12px',
              padding: '8px 16px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '6px',
              color: 'rgba(255,255,255,0.5)',
              cursor: 'pointer',
              fontSize: '12px',
            }}>
              <Upload size={12} /> Browse Files
              <input type="file" className="hidden" accept="image/*,.map,.svg" onChange={handleFileInput} disabled={processing} />
            </label>
          </div>

          {/* Status Message */}
          {statusMsg && (
            <div style={{
              padding: '12px',
              borderRadius: '8px',
              background: savedToCampaign ? 'rgba(34,197,94,0.08)' : 'rgba(245,158,11,0.08)',
              border: `1px solid ${savedToCampaign ? 'rgba(34,197,94,0.2)' : 'rgba(245,158,11,0.2)'}`,
              fontSize: '12px',
              color: savedToCampaign ? '#22c55e' : '#f59e0b',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '8px',
            }}>
              {savedToCampaign && <CheckCircle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />}
              <span>{statusMsg}</span>
            </div>
          )}

          {/* View on Map Button */}
          {savedToCampaign && (
            <button
              onClick={() => router.push(`/campaigns/${campaignId}/map`)}
              className="btn btn--primary w-full"
              style={{ fontSize: '13px', padding: '12px' }}
            >
              <Save size={14} style={{ display: 'inline', marginRight: '6px' }} />
              View on Campaign Map
            </button>
          )}

          {/* Open in New Tab */}
          <a
            href="https://azgaar.github.io/Fantasy-Map-Generator/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px',
              fontSize: '11px',
              color: 'rgba(255,255,255,0.3)',
              textDecoration: 'none',
            }}
          >
            <ExternalLink size={10} /> Open in New Tab
          </a>
        </div>
      </aside>

      {/* iframe Container */}
      <main className="flex-1 relative bg-black flex flex-col">
        <iframe 
          src="https://azgaar.github.io/Fantasy-Map-Generator/" 
          className="block w-full flex-1 border-none"
          title="Azgaar Fantasy Map Generator"
          allow="fullscreen; clipboard-read; clipboard-write; downloads"
        />
      </main>
    </div>
  );
}
