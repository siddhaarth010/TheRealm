'use client';

import React, { useState, useEffect } from 'react';
import { Layer, Image as KonvaImage, Group, Rect, Text, Circle } from 'react-konva';
import useImage from 'use-image';
import { Scene, LiveToken, RealtimeEventType } from '@realm/shared';

import { useEngineStore } from '../sync/useEngineStore';

interface TokenLayerProps {
  scene: Scene;
  tokenIds: string[];
  isDM: boolean;
}

const getFootprintCells = (size: string) => {
  switch (size) {
    case 'Tiny':
    case 'Small':
    case 'Medium': return 1;
    case 'Large': return 2;
    case 'Huge': return 3;
    case 'Gargantuan': return 4;
    default: return 1;
  }
};

const TokenEntity = React.memo(({ 
  tokenId, 
  scene, 
  isDM 
}: { 
  tokenId: string, 
  scene: Scene, 
  isDM: boolean
}) => {
  const token = useEngineStore(state => state.tokens[tokenId]);
  const updateTokenOptimistic = useEngineStore(state => state.updateTokenOptimistic);
  const broadcastEvent = useEngineStore(state => state.broadcastEvent);

  const [image] = useImage(token?.image_url || '/placeholder-token.png');
  
  if (!token) return null;

  const footprint = getFootprintCells(token.size_category);
  const pxSize = footprint * scene.grid_size_px;
  
  // Is this token allowed to be moved by the current user?
  // Hardcoded for now: DMs can move anything. Players should only move owned tokens.
  const isDraggable = isDM || true; // TODO: check token.owner_user_id === currentUserId
  
  const handleDragMove = (e: any) => {
    // Ephemeral broadcast while dragging
    broadcastEvent('token_move', {
      id: token.id,
      x: e.target.x(),
      y: e.target.y(),
      rotation: e.target.rotation()
    });
  };

  const handleDragEnd = (e: any) => {
    let finalX = e.target.x();
    let finalY = e.target.y();

    // Snap to grid
    if (scene.grid_type === 'square') {
      finalX = Math.round(finalX / scene.grid_size_px) * scene.grid_size_px;
      finalY = Math.round(finalY / scene.grid_size_px) * scene.grid_size_px;
    }

    updateTokenOptimistic(token.id, { x: finalX, y: finalY });
    
    // Broadcast final snap
    broadcastEvent('token_move', {
      id: token.id,
      x: finalX,
      y: finalY,
      rotation: e.target.rotation()
    });

    // In a full implementation, trigger the Postgres API here
    // fetch(`/api/engine/tokens/${token.id}`, { method: 'PATCH', body: JSON.stringify({ x: finalX, y: finalY }) })
  };

  const hpPercent = token.max_hp > 0 ? Math.max(0, Math.min(1, token.current_hp / token.max_hp)) : 0;
  
  return (
    <Group 
      x={token.x} 
      y={token.y} 
      draggable={isDraggable && !token.locked}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
    >
      {/* Hidden outline for DM */}
      {!token.visible_to_players && isDM && (
        <Rect
          x={0}
          y={0}
          width={pxSize}
          height={pxSize}
          stroke="rgba(255,0,0,0.8)"
          strokeWidth={4}
          dash={[10, 5]}
        />
      )}

      {/* Token Image Masked as Circle */}
      <Group clipFunc={(ctx) => { ctx.arc(pxSize/2, pxSize/2, pxSize/2, 0, Math.PI * 2); }}>
        <Rect width={pxSize} height={pxSize} fill="#222" />
        {image && (
          <KonvaImage 
            image={image} 
            width={pxSize} 
            height={pxSize} 
            rotation={token.rotation}
            offset={{ x: pxSize/2, y: pxSize/2 }} // rotate around center
            x={pxSize/2}
            y={pxSize/2}
          />
        )}
      </Group>
      
      {/* Border ring */}
      <Circle
        x={pxSize/2}
        y={pxSize/2}
        radius={pxSize/2}
        stroke={token.visible_to_players ? "white" : "red"}
        strokeWidth={3}
      />

      {/* HP Bar */}
      <Rect
        x={0}
        y={pxSize + 5}
        width={pxSize}
        height={6}
        fill="red"
        cornerRadius={3}
      />
      <Rect
        x={0}
        y={pxSize + 5}
        width={pxSize * hpPercent}
        height={6}
        fill="#00ff00"
        cornerRadius={3}
      />

      {/* Temp HP indicator */}
      {token.temp_hp > 0 && (
        <Rect
          x={0}
          y={pxSize + 5}
          width={pxSize * Math.min(1, token.temp_hp / token.max_hp)} // arbitrary scale for temp
          height={6}
          fill="#00ccff"
          cornerRadius={3}
          opacity={0.8}
        />
      )}
      {token.name && (
        <Text
          x={0}
          y={-20}
          text={token.name}
          fill="white"
          fontSize={14}
          fontFamily="Inter, sans-serif"
          align="center"
          width={pxSize}
          shadowColor="black"
          shadowBlur={4}
          shadowOffsetX={1}
          shadowOffsetY={1}
        />
      )}
    </Group>
  );
});

export default function TokenLayer({ scene, tokenIds, isDM }: TokenLayerProps) {
  return (
    <Layer>
      {tokenIds.map(id => (
        <TokenEntity 
          key={id}
          tokenId={id}
          scene={scene}
          isDM={isDM}
        />
      ))}
    </Layer>
  );
}
