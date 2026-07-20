'use client';

import { useEffect } from 'react';

interface AssetPreloaderProps {
  urls: (string | null | undefined)[];
  onComplete: () => void;
}

export default function AssetPreloader({ urls, onComplete }: AssetPreloaderProps) {
  useEffect(() => {
    let isCancelled = false;
    
    const validUrls = urls.filter(u => u) as string[];
    
    if (validUrls.length === 0) {
      onComplete();
      return;
    }

    let loadedCount = 0;
    const totalCount = validUrls.length;

    const checkComplete = () => {
      loadedCount++;
      if (loadedCount >= totalCount && !isCancelled) {
        onComplete();
      }
    };

    validUrls.forEach(url => {
      const img = new window.Image();
      img.onload = checkComplete;
      img.onerror = checkComplete; // Still complete if it fails
      img.src = url;
    });

    return () => {
      isCancelled = true;
    };
  }, [urls.join(','), onComplete]);

  return null;
}
