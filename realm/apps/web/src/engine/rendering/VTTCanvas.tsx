'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Stage, Layer } from 'react-konva';
import { Scene, LiveToken, FogState } from '@realm/shared';
import BackgroundLayer from './BackgroundLayer';
import GridLayer from './GridLayer';
import FogLayer from './FogLayer';
import TokenLayer from './TokenLayer';
import UILayer from './UILayer';
import AssetPreloader from './AssetPreloader';
import { useEngineStore } from '../sync/useEngineStore';

interface VTTCanvasProps {
  scene: Scene;
  isDM: boolean;
}

export default function VTTCanvas({ scene, isDM }: VTTCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const updateFogOptimistic = useEngineStore(state => state.updateFogOptimistic);
  const broadcastEvent = useEngineStore(state => state.broadcastEvent);
  
  // Preloading state
  const [isAssetsLoaded, setIsAssetsLoaded] = useState(false);

  // We only subscribe to token IDs instead of the full token objects to prevent re-renders on every token move
  const tokenIds = useEngineStore(state => Object.keys(state.tokens).filter(id => isDM || state.tokens[id].visible_to_players));
  // Fetch image URLs for preloading
  const tokenImageUrls = useEngineStore(state => tokenIds.map(id => state.tokens[id]?.image_url));
  const fogState = useEngineStore(state => state.fog);
  
  const [stageSize, setStageSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        });
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleWheel = useCallback((e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.1;
    const stage = e.target.getStage();
    const oldScale = stage.scaleX();

    const mousePointTo = {
      x: stage.getPointerPosition().x / oldScale - stage.x() / oldScale,
      y: stage.getPointerPosition().y / oldScale - stage.y() / oldScale,
    };

    const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
    setScale(newScale);
    setPosition({
      x: -(mousePointTo.x - stage.getPointerPosition().x / newScale) * newScale,
      y: -(mousePointTo.y - stage.getPointerPosition().y / newScale) * newScale,
    });
  }, []);



  if (!isAssetsLoaded) {
    const urlsToLoad = [scene.background_image_url, ...tokenImageUrls];
    return (
      <div style={{ width: '100%', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#111' }}>
        <AssetPreloader urls={urlsToLoad} onComplete={() => setIsAssetsLoaded(true)} />
        <div style={{ color: 'white', fontFamily: 'var(--font-display)' }}>Loading Assets...</div>
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100vh', background: '#111' }}>
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        scaleX={scale}
        scaleY={scale}
        x={position.x}
        y={position.y}
        draggable={!isDM} // DMs might want to draw, so drag needs to be handled conditionally
        onWheel={handleWheel}
      >
        <BackgroundLayer scene={scene} />
        
        {scene.grid_type !== 'none' && (
          <GridLayer scene={scene} />
        )}

        <FogLayer 
          scene={scene} 
          fogState={fogState} 
          isDM={isDM}
          updateFogOptimistic={updateFogOptimistic}
          broadcastEvent={broadcastEvent}
        />

        <TokenLayer 
          scene={scene}
          tokenIds={tokenIds} 
          isDM={isDM}
        />

        <UILayer isDM={isDM} />
      </Stage>
    </div>
  );
}
