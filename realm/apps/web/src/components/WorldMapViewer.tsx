'use client';

import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, ImageOverlay, Marker, Tooltip, useMapEvents, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from '@realm/shared';

// Create a custom div icon for our pins
const createCustomIcon = (iconType: string, isRevealed: boolean) => {
  let iconText = '[X]';
  if (iconType === 'city') iconText = '[C]';
  if (iconType === 'capital') iconText = '[K]';
  if (iconType === 'dungeon') iconText = '[D]';
  if (iconType === 'forest') iconText = '[F]';

  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div style="font-size: 16px; font-weight: bold; background: white; padding: 2px 4px; border: 2px solid black; border-radius: 4px; color: black; filter: ${isRevealed ? 'none' : 'grayscale(100%) opacity(0.6)'};">${iconText}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    tooltipAnchor: [0, -30]
  });
};

interface WorldMapViewerProps {
  mapImageUrl?: string | null;
  boundsX: number;
  boundsY: number;
  pins: MapPin[];
  geoJsonData?: any;
  isDm: boolean;
  onPinClick: (pin: MapPin) => void;
  onMapClick?: (x: number, y: number) => void;
}

// A component to attach map click events without breaking React-Leaflet
const MapEvents = ({ onClick }: { onClick?: (x: number, y: number) => void }) => {
  useMapEvents({
    click(e) {
      if (onClick) {
        onClick(e.latlng.lng, e.latlng.lat);
      }
    },
  });
  return null;
};

export default function WorldMapViewer({
  mapImageUrl,
  boundsX,
  boundsY,
  pins,
  geoJsonData,
  isDm,
  onPinClick,
  onMapClick
}: WorldMapViewerProps) {
  
  // CRS.Simple uses a Cartesian coordinate system
  const bounds: L.LatLngBoundsExpression = [[0, 0], [boundsY, boundsX]];
  
  // We need to determine visible pins
  const visiblePins = pins.filter(pin => isDm || pin.is_revealed);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#111' }}>
      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        maxZoom={4}
        minZoom={-2}
        style={{ height: '100%', width: '100%' }}
        attributionControl={false}
      >
        {mapImageUrl && <ImageOverlay url={mapImageUrl} bounds={bounds} />}
        {geoJsonData && <GeoJSON key={JSON.stringify(geoJsonData).substring(0, 50)} data={geoJsonData} style={{ color: '#c29b62', weight: 2, fillOpacity: 0.2 }} />}
        <MapEvents onClick={onMapClick} />
        
        {visiblePins.map((pin) => (
          <Marker 
            key={pin.id} 
            position={[pin.y, pin.x]} 
            icon={createCustomIcon(pin.icon, pin.is_revealed)}
            eventHandlers={{
              click: () => onPinClick(pin)
            }}
          >
            <Tooltip direction="top" offset={[0, -20]} opacity={1}>
              <strong>{pin.name}</strong>
              {!pin.is_revealed && <div style={{ color: '#ff4444', fontSize: '10px' }}>Hidden from players</div>}
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
