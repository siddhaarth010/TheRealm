'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Layer, Rect, Group, Path } from 'react-konva';
import { Scene, FogState, RealtimeEventType } from '@realm/shared';

interface FogLayerProps {
  scene: Scene;
  fogState: FogState | null;
  isDM: boolean;
  updateFogOptimistic: (fog: FogState) => void;
  broadcastEvent: (type: RealtimeEventType, payload: any) => void;
}

export default function FogLayer({ scene, fogState, isDM, updateFogOptimistic, broadcastEvent }: FogLayerProps) {
  const isDrawing = useRef(false);
  const [paintMode, setPaintMode] = useState<'reveal' | 'hide'>('reveal');

  // Convert revealed_cells (e.g. ["2,3", "4,5"]) to an easier structure for rendering
  // We'll render a black rect covering everything, then use destination-out to punch transparent holes
  
  const revealedSet = new Set(fogState?.revealed_cells || []);

  const handlePointerDown = (e: any) => {
    if (!isDM) return;
    
    // Middle click or right click usually pans, so only use left click for fog paint
    if (e.evt.button !== 0) return;
    
    // Shift key toggles hide vs reveal
    const mode = e.evt.shiftKey ? 'hide' : 'reveal';
    setPaintMode(mode);
    isDrawing.current = true;
    
    paintCell(e);
  };

  const handlePointerMove = (e: any) => {
    if (!isDrawing.current || !isDM) return;
    paintCell(e);
  };

  const handlePointerUp = () => {
    if (!isDM) return;
    if (isDrawing.current) {
      isDrawing.current = false;
      // In a full implementation, we'd fire an API call here to persist the final array to Postgres
      // For now, the optimistic state is active and we're broadcasting.
    }
  };

  const paintCell = (e: any) => {
    const stage = e.target.getStage();
    const pointerPos = stage.getPointerPosition();
    const scale = stage.scaleX();
    
    // Convert screen pointer pos to canvas stage pos
    const x = (pointerPos.x - stage.x()) / scale;
    const y = (pointerPos.y - stage.y()) / scale;

    // Convert pixel to grid cell
    const cellX = Math.floor(x / scene.grid_size_px);
    const cellY = Math.floor(y / scene.grid_size_px);
    
    if (cellX < 0 || cellY < 0) return;

    const cellKey = `${cellX},${cellY}`;

    let changed = false;
    const newSet = new Set(revealedSet);

    if (paintMode === 'reveal') {
      if (!newSet.has(cellKey)) {
        newSet.add(cellKey);
        changed = true;
      }
    } else {
      if (newSet.has(cellKey)) {
        newSet.delete(cellKey);
        changed = true;
      }
    }

    if (changed) {
      const newRevealedCells = Array.from(newSet);
      
      const newFogState: FogState = {
        id: fogState?.id || 'temp',
        scene_id: scene.id,
        grid_width: Math.ceil(scene.width_px / scene.grid_size_px),
        grid_height: Math.ceil(scene.height_px / scene.grid_size_px),
        revealed_cells: newRevealedCells,
        updated_at: new Date().toISOString()
      };

      // Optimistic UI update
      updateFogOptimistic(newFogState);
      // Realtime ephemeral broadcast so players see the DM brushing in real-time
      // We send an incremental diff rather than the entire massive array for network performance
      broadcastEvent('fog_brush', { action: paintMode, cellKey });
    }
  };

  // Convert all cells into a single SVG path string for maximum rendering performance
  const sz = scene.grid_size_px;
  const pathData = Array.from(revealedSet).map(cellKey => {
    const [cx, cy] = cellKey.split(',').map(Number);
    return `M ${cx * sz} ${cy * sz} h ${sz} v ${sz} h -${sz} Z`;
  }).join(' ');

  return (
    <Layer 
      id="fog-layer"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      // Allows events to pass through if the DM isn't drawing
    >
      <Group>
        {/* The solid fog mask */}
        <Rect
          x={0}
          y={0}
          width={scene.width_px}
          height={scene.height_px}
          fill="rgba(0, 0, 0, 0.95)"
          listening={false}
        />
        
        {/* The punched out holes via a single Path instead of thousands of Rects */}
        {pathData && (
          <Path
            data={pathData}
            fill="black"
            globalCompositeOperation="destination-out"
            listening={false}
          />
        )}
      </Group>

      {/* DM-only overlay for hidden cells (slight gray tint so DM knows what's hidden vs revealed) */}
      {isDM && (
        <Rect
          x={0}
          y={0}
          width={scene.width_px}
          height={scene.height_px}
          fill="rgba(0, 0, 255, 0.1)" // Very subtle blue tint for DM to see fog boundaries
          globalCompositeOperation="source-over"
          listening={false} // Important: don't block clicks from hitting the layer above
        />
      )}
    </Layer>
  );
}
