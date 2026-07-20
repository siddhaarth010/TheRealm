'use client';

import React, { useMemo } from 'react';
import { Layer, Line } from 'react-konva';
import { Scene } from '@realm/shared';

interface GridLayerProps {
  scene: Scene;
}

export default function GridLayer({ scene }: GridLayerProps) {
  const { width_px, height_px, grid_size_px } = scene;

  // Memoize grid lines to prevent re-renders on every zoom/pan
  const gridLines = useMemo(() => {
    const lines = [];
    const stroke = 'rgba(255, 255, 255, 0.15)'; // Subtle white grid
    const strokeWidth = 1;

    // Vertical lines
    for (let x = 0; x <= width_px; x += grid_size_px) {
      lines.push(
        <Line
          key={`v-${x}`}
          points={[x, 0, x, height_px]}
          stroke={stroke}
          strokeWidth={strokeWidth}
          listening={false} // Optimization: grid lines don't need pointer events
        />
      );
    }

    // Horizontal lines
    for (let y = 0; y <= height_px; y += grid_size_px) {
      lines.push(
        <Line
          key={`h-${y}`}
          points={[0, y, width_px, y]}
          stroke={stroke}
          strokeWidth={strokeWidth}
          listening={false}
        />
      );
    }

    return lines;
  }, [width_px, height_px, grid_size_px]);

  return (
    <Layer id="grid-layer">
      {gridLines}
    </Layer>
  );
}
