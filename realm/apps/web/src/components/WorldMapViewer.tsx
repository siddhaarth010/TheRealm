'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { MapContainer, ImageOverlay, Marker, Tooltip, useMapEvents, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, PinCategory } from '@realm/shared';
import { getMapMarkerIconHtml, getAllCategories } from './MapMarkerUtils';
import { Filter, Eye, EyeOff, X } from 'lucide-react';

interface WorldMapViewerProps {
  mapImageUrl?: string | null;
  svgDataUrl?: string | null;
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
  svgDataUrl,
  boundsX,
  boundsY,
  pins,
  geoJsonData,
  isDm,
  onPinClick,
  onMapClick
}: WorldMapViewerProps) {
  
  const [showFilters, setShowFilters] = useState(false);
  const [activeCategories, setActiveCategories] = useState<Set<PinCategory>>(new Set());
  const [showHidden, setShowHidden] = useState(true);
  const [filterTags, setFilterTags] = useState<string[]>([]);

  // CRS.Simple uses a Cartesian coordinate system
  const bounds: L.LatLngBoundsExpression = [[0, 0], [boundsY, boundsX]];
  
  // Determine the image URL to display
  const [displayImageUrl, setDisplayImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    
    if (svgDataUrl && svgDataUrl.trim().startsWith('<svg')) {
      // SVGs loaded in <img> tags strictly require the xmlns attribute
      let processedSvg = svgDataUrl;
      if (!processedSvg.includes('xmlns=')) {
        processedSvg = processedSvg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      
      // Use Blob URLs instead of Data URIs to bypass browser URL length limits for massive maps
      const blob = new Blob([processedSvg], { type: 'image/svg+xml;charset=utf-8' });
      objectUrl = URL.createObjectURL(blob);
      setDisplayImageUrl(objectUrl);
    } else {
      setDisplayImageUrl(svgDataUrl || mapImageUrl || null);
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [mapImageUrl, svgDataUrl]);

  // Get all unique tags across pins
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    pins.forEach(pin => {
      pin.tags?.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [pins]);

  // Filter pins based on active filters
  const visiblePins = useMemo(() => {
    return pins.filter(pin => {
      // Visibility filter
      if (!isDm && !pin.is_revealed) return false;
      if (isDm && !showHidden && !pin.is_revealed) return false;
      
      // Category filter
      if (activeCategories.size > 0 && !activeCategories.has(pin.category || 'custom')) return false;
      
      // Tag filter
      if (filterTags.length > 0 && !filterTags.some(tag => pin.tags?.includes(tag))) return false;
      
      return true;
    });
  }, [pins, isDm, showHidden, activeCategories, filterTags]);

  const categories = getAllCategories();

  const toggleCategory = (cat: PinCategory) => {
    setActiveCategories(prev => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const toggleTag = (tag: string) => {
    setFilterTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const hasActiveFilters = activeCategories.size > 0 || filterTags.length > 0 || !showHidden;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#0d1117' }}>
      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        maxZoom={4}
        minZoom={-2}
        style={{ height: '100%', width: '100%' }}
        attributionControl={false}
      >
        {displayImageUrl && <ImageOverlay url={displayImageUrl} bounds={bounds} />}
        {geoJsonData && (
          <GeoJSON 
            key={JSON.stringify(geoJsonData).substring(0, 50)} 
            data={geoJsonData} 
            style={{ 
              color: '#c29b62', 
              weight: 2, 
              fillOpacity: 0.2,
              fillColor: '#c29b62'
            }} 
          />
        )}
        <MapEvents onClick={onMapClick} />
        
        {visiblePins.map((pin) => (
          <Marker 
            key={pin.id} 
            position={[pin.y, pin.x]} 
            icon={L.divIcon({
              className: 'realm-map-marker',
              html: getMapMarkerIconHtml(
                (pin.category || pin.icon || 'custom') as PinCategory, 
                pin.is_revealed,
                pin.color || undefined
              ),
              iconSize: [28, 36],
              iconAnchor: [14, 36],
              tooltipAnchor: [0, -36],
            })}
            eventHandlers={{
              click: () => onPinClick(pin)
            }}
          >
            <Tooltip direction="top" offset={[0, -4]} opacity={1}>
              <div style={{ 
                background: 'rgba(15, 15, 25, 0.95)', 
                color: '#fff', 
                padding: '6px 10px', 
                borderRadius: '6px',
                border: '1px solid rgba(255,255,255,0.1)',
                maxWidth: '200px'
              }}>
                <strong style={{ display: 'block', fontSize: '13px' }}>{pin.name}</strong>
                {pin.description && (
                  <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', display: 'block', marginTop: '2px' }}>
                    {pin.description.substring(0, 60)}{pin.description.length > 60 ? '…' : ''}
                  </span>
                )}
                {!pin.is_revealed && (
                  <div style={{ color: '#ef4444', fontSize: '10px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <EyeOff size={10} /> Hidden from players
                  </div>
                )}
                {pin.tags && pin.tags.length > 0 && (
                  <div style={{ marginTop: '4px', display: 'flex', gap: '3px', flexWrap: 'wrap' }}>
                    {pin.tags.slice(0, 3).map(tag => (
                      <span key={tag} style={{ 
                        fontSize: '9px', 
                        background: 'rgba(255,255,255,0.1)', 
                        padding: '1px 5px', 
                        borderRadius: '4px',
                        color: 'rgba(255,255,255,0.5)'
                      }}>{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>

      {/* Pin Filter Toolbar */}
      {isDm && (
        <div style={{ 
          position: 'absolute', 
          top: '12px', 
          left: '12px', 
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              background: hasActiveFilters ? 'var(--color-accent-500, #c29b62)' : 'rgba(15, 15, 25, 0.85)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
              backdropFilter: 'blur(8px)',
              transition: 'all 0.2s ease',
            }}
          >
            <Filter size={14} />
            Filters
            {hasActiveFilters && (
              <span style={{ 
                background: '#fff', 
                color: '#000', 
                borderRadius: '50%', 
                width: '16px', 
                height: '16px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '10px',
                fontWeight: 'bold'
              }}>
                {activeCategories.size + filterTags.length + (showHidden ? 0 : 1)}
              </span>
            )}
          </button>

          {/* Filter Panel */}
          {showFilters && (
            <div style={{
              background: 'rgba(15, 15, 25, 0.92)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              padding: '14px',
              minWidth: '220px',
              color: '#fff',
              fontSize: '12px',
              animation: 'fadeIn 0.2s ease',
            }}>
              {/* Visibility Toggle */}
              <div style={{ marginBottom: '12px' }}>
                <button
                  onClick={() => setShowHidden(!showHidden)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 10px',
                    background: showHidden ? 'rgba(255,255,255,0.08)' : 'rgba(239,68,68,0.2)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '6px',
                    color: '#fff',
                    cursor: 'pointer',
                    width: '100%',
                    fontSize: '11px',
                  }}
                >
                  {showHidden ? <Eye size={12} /> : <EyeOff size={12} />}
                  {showHidden ? 'Showing hidden pins' : 'Hiding hidden pins'}
                </button>
              </div>

              {/* Category Filters */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ 
                  fontSize: '10px', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.05em', 
                  color: 'rgba(255,255,255,0.4)', 
                  marginBottom: '6px',
                  fontWeight: 600
                }}>
                  Categories
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                  {categories.map(({ category, label, color }) => (
                    <button
                      key={category}
                      onClick={() => toggleCategory(category)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '5px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '11px',
                        fontWeight: 500,
                        background: activeCategories.has(category) ? color : 'rgba(255,255,255,0.06)',
                        color: activeCategories.has(category) ? '#fff' : 'rgba(255,255,255,0.6)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tag Filters */}
              {allTags.length > 0 && (
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ 
                    fontSize: '10px', 
                    textTransform: 'uppercase', 
                    letterSpacing: '0.05em', 
                    color: 'rgba(255,255,255,0.4)', 
                    marginBottom: '6px',
                    fontWeight: 600
                  }}>
                    Tags
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {allTags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '10px',
                          border: filterTags.includes(tag) ? '1px solid rgba(255,255,255,0.3)' : '1px solid rgba(255,255,255,0.1)',
                          cursor: 'pointer',
                          fontSize: '10px',
                          background: filterTags.includes(tag) ? 'rgba(255,255,255,0.15)' : 'transparent',
                          color: filterTags.includes(tag) ? '#fff' : 'rgba(255,255,255,0.5)',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Clear All */}
              {hasActiveFilters && (
                <button
                  onClick={() => {
                    setActiveCategories(new Set());
                    setFilterTags([]);
                    setShowHidden(true);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '6px 10px',
                    background: 'rgba(239,68,68,0.15)',
                    border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: '6px',
                    color: '#ef4444',
                    cursor: 'pointer',
                    width: '100%',
                    fontSize: '11px',
                    justifyContent: 'center',
                    marginTop: '4px',
                  }}
                >
                  <X size={12} /> Clear All Filters
                </button>
              )}

              {/* Pin Count */}
              <div style={{ 
                marginTop: '8px', 
                paddingTop: '8px', 
                borderTop: '1px solid rgba(255,255,255,0.06)', 
                fontSize: '10px', 
                color: 'rgba(255,255,255,0.3)',
                textAlign: 'center'
              }}>
                Showing {visiblePins.length} of {pins.length} pins
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pin Count Badge (bottom-right) */}
      <div style={{
        position: 'absolute',
        bottom: '12px',
        right: '12px',
        zIndex: 1000,
        background: 'rgba(15, 15, 25, 0.8)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '6px',
        padding: '4px 10px',
        color: 'rgba(255,255,255,0.5)',
        fontSize: '11px',
      }}>
        {visiblePins.length} pin{visiblePins.length !== 1 ? 's' : ''}
        {isDm && ` • Click to add`}
      </div>
    </div>
  );
}
