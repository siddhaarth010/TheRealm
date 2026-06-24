import React from 'react';

export default function AzgaarGenerator() {
  return (
    <div className="flex flex-col h-full w-full bg-[var(--color-bg-deepest)]">
      <div className="flex justify-between items-center p-3 border-b border-[var(--color-border)] bg-[var(--color-bg-deep)] shrink-0">
        <div>
          <h3 className="font-bold text-lg text-[var(--color-text-primary)]">Azgaar's Fantasy Map Generator</h3>
          <p className="text-xs text-[var(--color-text-secondary)]">Procedural world and regional map generation.</p>
        </div>
        <div className="flex gap-2">
          <div className="text-xs bg-[var(--color-bg-surface)] p-2 rounded border border-[var(--color-border)]">
            <strong>Tip:</strong> Use the <em>Save</em> button in Azgaar to download a <code>.map</code> file, then upload it to your campaign's World Map page.
          </div>
          <a href="https://azgaar.github.io/Fantasy-Map-Generator/" target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm flex items-center">
            Open in New Tab
          </a>
        </div>
      </div>
      <div className="flex-1 relative">
        <iframe 
          src="https://azgaar.github.io/Fantasy-Map-Generator/" 
          className="absolute inset-0 w-full h-full border-none"
          title="Azgaar's Fantasy Map Generator"
          allow="fullscreen"
        />
      </div>
    </div>
  );
}
