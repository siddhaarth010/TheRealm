'use client';

import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, ImageOverlay, Marker, Tooltip, useMapEvents, SVGOverlay } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CombatParticipant } from '@realm/shared';
import { Hand, Flashlight } from 'lucide-react';

const getHpColor = (current: number, max: number) => {
  if (current === 0) return 'var(--color-danger)';
  const pct = current / max;
  if (pct > 0.5) return 'var(--color-success)';
  if (pct > 0.2) return 'var(--color-warning)';
  return 'var(--color-danger)';
};

// Create a custom div icon for our participants
const createTokenIcon = (participant: CombatParticipant, isActive: boolean) => {
  const isDead = participant.conditions.includes('Dead');
  const isUnconscious = participant.conditions.includes('Unconscious');
  const opacity = isDead || isUnconscious ? 0.6 : 1;
  const filter = isDead ? 'grayscale(100%)' : 'none';
  
  const hpColor = getHpColor(participant.hp_current, participant.hp_max);
  const ringShadow = isActive ? `0 0 0 4px var(--color-accent-400)` : `0 0 0 2px ${hpColor}`;

  // Condense conditions into emojis
  let badgesHTML = '';
  if (participant.conditions.length > 0) {
    const badges = participant.conditions.map(c => {
      switch(c) {
        case 'Poisoned': return '<span style="color:var(--color-success)">Psn</span>';
        case 'Stunned': return '<span style="color:var(--color-warning)">Stn</span>';
        case 'Paralyzed': return '<span style="color:var(--color-accent-400)">Par</span>';
        case 'Prone': return '<span style="color:var(--color-text-secondary)">Prn</span>';
        case 'Unconscious': return '<span style="color:var(--color-text-tertiary)">Unc</span>';
        case 'Dead': return '<span style="color:var(--color-danger)">Dead</span>';
        case 'Blinded': return '<span style="color:var(--color-text-primary)">Bld</span>';
        case 'Charmed': return '<span style="color:var(--color-funny)">Chm</span>';
        case 'Frightened': return '<span style="color:var(--color-warning)">Frt</span>';
        case 'Invisible': return '<span style="color:var(--color-text-secondary)">Inv</span>';
        default: return '<span style="color:var(--color-warning)">!</span>';
      }
    });
    badgesHTML = `<div style="position: absolute; top: -8px; right: -8px; display: flex; gap: 2px; font-size: 10px; background: rgba(0,0,0,0.7); padding: 2px; border-radius: 4px;">${badges.join('')}</div>`;
  }

  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div style="
      position: relative;
      font-size: 16px; 
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-bg-surface); 
      border-radius: 50%; 
      color: var(--color-text-primary); 
      opacity: ${opacity};
      filter: ${filter};
      box-shadow: ${ringShadow}, 0 4px 6px rgba(0,0,0,0.5);
      transition: transform 0.3s ease;
    ">
      ${participant.portrait_emoji}
      ${badgesHTML}
    </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    tooltipAnchor: [0, -16]
  });
};

interface BattleMapViewerProps {
  mapImageUrl: string;
  isRevealed: boolean;
  participants: CombatParticipant[];
  activeParticipantId: string | null;
  isDM: boolean;
  onMapClick?: (x: number, y: number) => void;
  onTokenClick?: (participant: CombatParticipant) => void;
  onTokenDragEnd?: (participantId: string, x: number, y: number) => void;
  revealedZones?: {x: number, y: number, r: number}[];
  onAddRevealedZone?: (x: number, y: number, r: number) => void;
}

// A component to attach map click events without breaking React-Leaflet
const MapEvents = ({ onClick, onDoubleClick }: { onClick?: (x: number, y: number) => void, onDoubleClick?: (x: number, y: number) => void }) => {
  useMapEvents({
    click(e) {
      if (onClick) onClick(e.latlng.lng, e.latlng.lat);
    },
    dblclick(e) {
      if (onDoubleClick) onDoubleClick(e.latlng.lng, e.latlng.lat);
    }
  });
  return null;
};

// Ping Icon
const createPingIcon = () => L.divIcon({
  className: 'custom-leaflet-icon',
  html: `<div style="
    width: 24px;
    height: 24px;
    border: 3px solid var(--color-accent-400);
    border-radius: 50%;
    animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
  "></div>
  <style>
    @keyframes ping {
      75%, 100% {
        transform: scale(3);
        opacity: 0;
      }
    }
  </style>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

export default function BattleMapViewer({
  mapImageUrl,
  isRevealed,
  participants,
  activeParticipantId,
  isDM,
  onMapClick,
  onTokenClick,
  onTokenDragEnd,
  revealedZones = [],
  onAddRevealedZone
}: BattleMapViewerProps) {
  
  const [pings, setPings] = useState<{id: string, x: number, y: number}[]>([]);
  const [activeTool, setActiveTool] = useState<'move' | 'reveal'>('move');
  const [naturalSize, setNaturalSize] = useState({ width: 1000, height: 1000 });

  useEffect(() => {
    if (mapImageUrl) {
      const img = new Image();
      img.onload = () => {
        setNaturalSize({ width: img.naturalWidth || 1000, height: img.naturalHeight || 1000 });
      };
      img.src = mapImageUrl;
    }
  }, [mapImageUrl]);

  const aspect = naturalSize.height / naturalSize.width;
  const boundsHeight = 1000 * aspect;

  // For Battle Map, we use a generic 1000 unit width, and dynamically scale height
  const bounds: L.LatLngBoundsExpression = [[0, 0], [boundsHeight, 1000]];
  
  if (!isDM && !isRevealed) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#000', color: 'var(--color-text-secondary)' }}>
        <h2>The map is currently hidden by the DM.</h2>
      </div>
    );
  }

  // Only render participants that have an x/y coordinate
  const placedParticipants = participants.filter(p => p.x !== undefined && p.y !== undefined);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#111' }}>
      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        maxZoom={3}
        minZoom={-1}
        style={{ height: '100%', width: '100%' }}
        attributionControl={false}
      >
        <ImageOverlay url={mapImageUrl} bounds={bounds} />
        
        {/* Fog of War Overlay */}
        <SVGOverlay attributes={{ stroke: 'none', fill: 'black', opacity: isDM ? '0.5' : '1' }} bounds={bounds}>
          <mask id="fow-mask">
            {/* The white rect makes everything visible to the mask (so it stays black) */}
            <rect x="0" y="0" width="1000" height={boundsHeight} fill="white" />
            {/* Black circles punch holes in the mask (making it transparent) */}
            {revealedZones.map((z, i) => (
              <circle key={i} cx={z.x} cy={boundsHeight - z.y} r={z.r} fill="black" />
            ))}
          </mask>
          <rect x="0" y="0" width="1000" height={boundsHeight} fill="black" mask="url(#fow-mask)" />
        </SVGOverlay>

        <MapEvents 
          onClick={(x, y) => {
            if (activeTool === 'reveal' && onAddRevealedZone) {
              onAddRevealedZone(x, y, 100); // 100 unit radius reveal
            } else if (onMapClick) {
              onMapClick(x, y);
            }
          }} 
          onDoubleClick={(x, y) => {
            const id = Math.random().toString();
            setPings(prev => [...prev, { id, x, y }]);
            setTimeout(() => setPings(prev => prev.filter(p => p.id !== id)), 2000);
          }} 
        />
        
        {pings.map(ping => (
          <Marker key={ping.id} position={[ping.y, ping.x]} icon={createPingIcon()} interactive={false} />
        ))}
        
        {placedParticipants.map((p) => (
          <Marker 
            key={p.id} 
            position={[p.y!, p.x!]} 
            icon={createTokenIcon(p, p.id === activeParticipantId)}
            draggable={isDM}
            eventHandlers={{
              click: () => onTokenClick && onTokenClick(p),
              dragend: (e) => {
                const marker = e.target;
                const position = marker.getLatLng();
                if (onTokenDragEnd) {
                  onTokenDragEnd(p.id, position.lng, position.lat);
                }
              }
            }}
          >
            <Tooltip direction="top" offset={[0, -16]} opacity={1}>
              <strong>{p.name}</strong>
              {p.hp_current === 0 && <div style={{ color: 'var(--color-danger)', fontSize: '10px' }}>Unconscious/Dead</div>}
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
      
      {!isRevealed && isDM && (
        <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ background: 'var(--color-danger)', color: 'white', padding: '4px 12px', borderRadius: 'var(--radius-md)', fontWeight: 'bold' }}>
            MAP HIDDEN FROM PLAYERS
          </div>
          <div style={{ background: 'var(--color-bg-surface)', padding: '8px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '8px', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 'bold', textTransform: 'uppercase' }}>DM Tools</div>
            <button 
              onClick={() => setActiveTool('move')} 
              className={`btn btn--sm ${activeTool === 'move' ? 'btn--primary' : 'btn--ghost'}`}
            >
              <Hand size={16} className="inline mr-2" /> Move Tokens
            </button>
            <button 
              onClick={() => setActiveTool('reveal')} 
              className={`btn btn--sm ${activeTool === 'reveal' ? 'btn--primary' : 'btn--ghost'}`}
            >
              <Flashlight size={16} className="inline mr-2" /> Reveal Area
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
