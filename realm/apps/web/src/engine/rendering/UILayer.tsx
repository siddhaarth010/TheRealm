'use client';

import React, { useState, useEffect } from 'react';
import { Layer, Circle, Group } from 'react-konva';
import { useSessionSync } from '../sync/SessionSyncProvider';

interface UILayerProps {
  isDM: boolean;
}

interface Ping {
  id: string;
  x: number;
  y: number;
  color: string;
  createdAt: number;
}

export default function UILayer({ isDM }: UILayerProps) {
  const { broadcastEvent } = useSessionSync();
  const [pings, setPings] = useState<Ping[]>([]);

  // Cleanup old pings
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setPings(prev => prev.filter(p => now - p.createdAt < 2000));
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Listen for pings from others (pseudo-code, normally you'd subscribe in useSessionSync)
  // For now this layer serves as the place for ephemeral UI elements like measuring tapes,
  // marquee select boxes, and pointer trails.

  return (
    <Layer id="ui-layer" listening={false}>
      {pings.map(ping => (
        <Group key={ping.id} x={ping.x} y={ping.y}>
          <Circle
            radius={20}
            stroke={ping.color}
            strokeWidth={4}
            opacity={0.8}
            // Add a konva animation here for an expanding ripple in a full implementation
          />
          <Circle
            radius={5}
            fill={ping.color}
          />
        </Group>
      ))}
    </Layer>
  );
}
