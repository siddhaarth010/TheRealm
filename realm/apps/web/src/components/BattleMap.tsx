'use client';

import React, { useState, useRef } from 'react';
import { Token } from '@realm/shared';

interface BattleMapProps {
  imageUrl: string;
  tokens: Token[];
  onTokenMove: (tokenId: string, x: number, y: number) => void;
  onTokenSelect: (token: Token) => void;
  isDM: boolean;
}

export default function BattleMap({ imageUrl, tokens, onTokenMove, onTokenSelect, isDM }: BattleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  
  const [dragToken, setDragToken] = useState<string | null>(null);

  const GRID_SIZE = 50; // 50px per square

  const handlePointerDown = (e: React.PointerEvent) => {
    // Check if middle click or shift+click for panning
    if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
      setIsPanning(true);
      setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      e.preventDefault();
      // capture pointer to track moves outside
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isPanning) {
      setIsPanning(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const zoomDelta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoom(z => Math.max(0.3, Math.min(3, z + zoomDelta)));
    }
  };

  const handleTokenDragStart = (e: React.DragEvent, tokenId: string) => {
    if (!isDM) {
      e.preventDefault();
      return;
    }
    e.stopPropagation();
    setDragToken(tokenId);
    e.dataTransfer.setData('text/plain', tokenId);
    
    // Create a transparent drag image
    const img = new Image();
    img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    e.dataTransfer.setDragImage(img, 0, 0);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow drop
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const tokenId = e.dataTransfer.getData('text/plain');
    if (!tokenId || !mapRef.current) return;

    const rect = mapRef.current.getBoundingClientRect();
    
    // Calculate drop position relative to the map container (accounting for zoom and pan)
    // Actually getBoundingClientRect() already accounts for pan/zoom relative to viewport
    // Wait, let's verify. Yes, rect.left and rect.top are where the 0,0 of the transformed element is on screen.
    // So e.clientX - rect.left gives unscaled pixels from the top-left of the image.
    // Wait, the clientX - rect.left is scaled by CSS transform scale().
    // We need to divide by zoom to get internal coordinate.
    
    const dropX = (e.clientX - rect.left) / zoom;
    const dropY = (e.clientY - rect.top) / zoom;

    // Snap to grid
    const gridX = Math.floor(dropX / GRID_SIZE);
    const gridY = Math.floor(dropY / GRID_SIZE);

    onTokenMove(tokenId, gridX, gridY);
    setDragToken(null);
  };

  return (
    <div 
      className={`relative w-full h-full bg-[var(--color-bg-base)] overflow-hidden ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Help tooltip */}
      <div className="absolute top-4 right-4 z-10 bg-[var(--color-bg-deep)]/80 backdrop-blur text-[var(--color-text-secondary)] text-[10px] uppercase tracking-widest px-3 py-1.5 rounded border border-[var(--color-border)] pointer-events-none">
        {isDM ? 'Shift+Drag to Pan • Scroll to Zoom' : 'Map View • Scroll to Zoom'}
      </div>

      <div 
        ref={mapRef}
        className="absolute origin-top-left"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
      >
        <img 
          src={imageUrl} 
          alt="Battle Map" 
          className="max-w-none shadow-2xl pointer-events-none opacity-80"
          style={{ display: 'block', minWidth: '800px' }}
        />
        
        {/* CSS Grid Overlay */}
        <div 
          className="absolute inset-0 pointer-events-none" 
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.15) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.15) 1px, transparent 1px)
            `,
            backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`
          }}
        />

        {/* Tokens */}
        {tokens.map(token => {
          const isDragging = dragToken === token.id;
          return (
            <div
              key={token.id}
              draggable={isDM}
              onDragStart={(e) => handleTokenDragStart(e, token.id)}
              onDragEnd={() => setDragToken(null)}
              onClick={(e) => {
                e.stopPropagation();
                onTokenSelect(token);
              }}
              className={`absolute rounded-full flex items-center justify-center text-2xl bg-[var(--color-bg-raised)] border-2 shadow-[var(--shadow-glow)] transition-all cursor-pointer ${isDragging ? 'opacity-50' : 'opacity-100'} ${isDM ? 'hover:border-[var(--color-accent-400)] hover:scale-105' : 'border-[var(--color-border)]'}`}
              style={{
                width: GRID_SIZE * 0.9,
                height: GRID_SIZE * 0.9,
                left: token.x * GRID_SIZE + (GRID_SIZE * 0.05),
                top: token.y * GRID_SIZE + (GRID_SIZE * 0.05),
                zIndex: isDragging ? 50 : 10,
                borderColor: token.entity_type === 'monster' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(255, 255, 255, 0.2)'
              }}
            >
              {token.portrait_url}
              
              {/* HP Bar */}
              <div className="absolute -bottom-2 w-full h-1.5 bg-black rounded-full overflow-hidden border border-white/10">
                <div 
                  className="h-full transition-all"
                  style={{ 
                    width: `${Math.max(0, Math.min(100, (token.hp_current / token.hp_max) * 100))}%`,
                    backgroundColor: token.hp_current > token.hp_max * 0.5 ? '#10b981' : token.hp_current > token.hp_max * 0.2 ? '#f59e0b' : '#ef4444'
                  }}
                />
              </div>

              {/* Conditions Badge */}
              {token.conditions.length > 0 && (
                <div className="absolute -top-2 -right-2 bg-[var(--color-danger)] text-[var(--color-text-primary)] text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold border border-[var(--color-bg-deep)] shadow">
                  {token.conditions.length}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Zoom Controls Overlay */}
      <div className="absolute bottom-4 left-4 flex gap-1 pointer-events-auto">
        <button onClick={() => setZoom(z => Math.max(0.3, z - 0.2))} className="btn btn--secondary btn--sm flex items-center justify-center p-0" style={{ width: '32px', height: '32px' }}>-</button>
        <button onClick={() => setZoom(1)} className="btn btn--secondary btn--sm flex items-center justify-center" style={{ height: '32px' }}>{(zoom * 100).toFixed(0)}%</button>
        <button onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="btn btn--secondary btn--sm flex items-center justify-center p-0" style={{ width: '32px', height: '32px' }}>+</button>
      </div>
    </div>
  );
}
