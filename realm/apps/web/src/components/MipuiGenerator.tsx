import React from 'react';

export default function MipuiGenerator() {
  return (
    <div className="flex flex-col h-full w-full bg-[var(--color-bg-deepest)]">
      <div className="flex justify-between items-center p-3 border-b border-[var(--color-border)] bg-[var(--color-bg-deep)] shrink-0">
        <div>
          <h3 className="font-bold text-lg text-[var(--color-text-primary)]">Mipui Battlemap Creator</h3>
          <p className="text-xs text-[var(--color-text-secondary)]">Grid-based map editor. Free for commercial use.</p>
        </div>
        <div className="flex gap-2">
          <div className="text-xs bg-[var(--color-bg-surface)] p-2 rounded border border-[var(--color-border)]">
            <strong>Tip:</strong> Export your battlemaps from here to use in the Live Session VTT.
          </div>
          <a href="https://www.mipui.net/app/" target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm flex items-center">
            Open in New Tab
          </a>
        </div>
      </div>
      <div className="flex-1 relative">
        <iframe 
          src="https://www.mipui.net/app/" 
          className="absolute inset-0 w-full h-full border-none"
          title="Mipui Battlemap Creator"
          allow="fullscreen"
        />
      </div>
    </div>
  );
}
