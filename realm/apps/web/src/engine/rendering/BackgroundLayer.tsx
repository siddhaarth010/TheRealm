'use client';

import React from 'react';
import { Layer, Image, Rect } from 'react-konva';
import useImage from 'use-image';
import { Scene } from '@realm/shared';

interface BackgroundLayerProps {
  scene: Scene;
}

export default function BackgroundLayer({ scene }: BackgroundLayerProps) {
  const [image] = useImage(scene.background_image_url || '');

  return (
    <Layer id="background-layer">
      {/* Fallback dark background if no image */}
      <Rect
        x={0}
        y={0}
        width={scene.width_px}
        height={scene.height_px}
        fill="#1a1a1a"
      />
      {image && (
        <Image
          image={image}
          x={0}
          y={0}
          width={scene.width_px}
          height={scene.height_px}
          // Optionally, add a subtle dark overlay to make tokens pop
          // filters={[Konva.Filters.Brighten]}
          // brightness={-0.1}
        />
      )}
    </Layer>
  );
}
