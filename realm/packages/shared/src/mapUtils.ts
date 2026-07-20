import { MapPin, PinCategory } from './index';

/**
 * Utility functions for handling and parsing map files from various generators.
 * Supports Azgaar .map files, Watabou SVG exports, and generic image uploads.
 */

// =============================================
//  Azgaar .map Parser
// =============================================

/**
 * Parses an Azgaar Fantasy Map Generator .map file.
 * 
 * Real Azgaar .map files are multi-section text files. The format is:
 * - Lines starting with specific headers (like "cells", "burgs", "states", etc.)
 *   followed by pipe-delimited data
 * - Or a JSON blob containing arrays of data objects
 * 
 * This parser handles both the raw pipe-delimited format and a direct JSON array format.
 */
export const parseAzgaarMap = async (file: File): Promise<MapPin[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const pins: MapPin[] = [];

        // Strategy 1: Try parsing as JSON array (some exports)
        if (content.trim().startsWith('[') || content.trim().startsWith('{')) {
          try {
            const data = JSON.parse(content);
            extractBurgsFromJson(data, pins);
            if (pins.length > 0) {
              resolve(pins);
              return;
            }
          } catch {
            // Not valid JSON — fall through to Strategy 2
          }
        }

        // Strategy 2: Parse the multi-section pipe-delimited format
        // Azgaar .map files contain sections separated by newlines.
        // Look for lines containing burg data (JSON arrays embedded in the text).
        const lines = content.split('\n');
        
        for (const line of lines) {
          const trimmed = line.trim();
          
          // Look for JSON arrays embedded in lines (burgs data is often a JSON array)
          if (trimmed.startsWith('[')) {
            try {
              const parsed = JSON.parse(trimmed);
              if (Array.isArray(parsed)) {
                extractBurgsFromArray(parsed, pins);
              }
            } catch {
              // Not valid JSON line, continue
            }
          }
          
          // Look for pipe-delimited sections containing burg-like data
          // Format: index|name|cell|x|y|state|capital|port|population|...
          if (trimmed.includes('|') && !trimmed.startsWith('#')) {
            const parts = trimmed.split('|');
            // Heuristic: a burg line has numeric ID, a name, and x/y coordinates
            if (parts.length >= 5) {
              const id = parseInt(parts[0]);
              const name = parts[1];
              const x = parseFloat(parts[3]);
              const y = parseFloat(parts[4]);
              const isCapital = parts.length > 6 && parts[6] === '1';
              const population = parts.length > 8 ? parseFloat(parts[8]) : undefined;
              
              if (!isNaN(id) && name && !isNaN(x) && !isNaN(y) && id > 0 && name.length > 0) {
                // Avoid duplicates
                if (!pins.some(p => p.name === name && Math.abs(p.x - x) < 1 && Math.abs(p.y - y) < 1)) {
                  pins.push({
                    id: `pin_azgaar_${id}`,
                    map_id: '',
                    name,
                    x,
                    y,
                    icon: isCapital ? 'capital' : 'city',
                    category: isCapital ? 'capital' : 'city',
                    description: population ? `Population: ~${Math.round(population * 1000).toLocaleString()}` : '',
                    lore: '',
                    dm_notes: '',
                    is_revealed: false,
                    tags: [],
                    color: '',
                    linked_npc_ids: [],
                    session_history: [],
                  });
                }
              }
            }
          }
        }

        resolve(pins);
      } catch (err) {
        console.error('Error parsing Azgaar map data:', err);
        // Resolve with empty pins rather than rejecting so the app can fallback to image mode
        resolve([]);
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read the map file'));
    };

    reader.readAsText(file);
  });
};

/** Extract burg pins from a parsed JSON structure */
function extractBurgsFromJson(data: any, pins: MapPin[]) {
  if (Array.isArray(data)) {
    for (const element of data) {
      if (element && typeof element === 'object') {
        if (element.burgs && Array.isArray(element.burgs)) {
          extractBurgsFromArray(element.burgs, pins);
        }
        // Also check for nested pack.burgs structure
        if (element.pack?.burgs && Array.isArray(element.pack.burgs)) {
          extractBurgsFromArray(element.pack.burgs, pins);
        }
      }
    }
  } else if (data && typeof data === 'object') {
    // Handle { pack: { burgs: [...] } } format
    if (data.pack?.burgs) {
      extractBurgsFromArray(data.pack.burgs, pins);
    }
    if (data.burgs) {
      extractBurgsFromArray(data.burgs, pins);
    }
  }
}

/** Extract burg objects from an array */
function extractBurgsFromArray(burgs: any[], pins: MapPin[]) {
  for (const burg of burgs) {
    if (burg && burg.name && (burg.x !== undefined || burg.x !== null) && (burg.y !== undefined || burg.y !== null)) {
      const x = parseFloat(burg.x);
      const y = parseFloat(burg.y);
      if (isNaN(x) || isNaN(y)) continue;
      
      // Skip the placeholder burg at index 0 (Azgaar uses index 0 as a sentinel)
      if (burg.i === 0 && burg.name === '') continue;
      
      const isCapital = burg.capital === 1 || burg.capital === true;
      
      pins.push({
        id: `pin_azgaar_${burg.i || Math.random().toString(36).substring(7)}`,
        map_id: '',
        name: burg.name,
        x,
        y,
        icon: isCapital ? 'capital' : 'city',
        category: isCapital ? 'capital' : 'city',
        description: burg.population ? `Population: ~${Math.round(burg.population * 1000).toLocaleString()}` : '',
        lore: '',
        dm_notes: '',
        is_revealed: false,
        tags: [],
        color: '',
        linked_npc_ids: [],
        session_history: [],
      });
    }
  }
}

// =============================================
//  SVG to PNG Conversion
// =============================================

/**
 * Converts an SVG string to a PNG data URL using an offscreen canvas.
 * Works in the browser environment only.
 */
export const parseSvgToPng = async (
  svgString: string,
  targetWidth: number = 2048,
  targetHeight?: number
): Promise<string> => {
  return new Promise((resolve, reject) => {
    // Create a Blob from the SVG string
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    
    const img = new Image();
    img.onload = () => {
      // Calculate dimensions preserving aspect ratio
      const aspect = img.naturalHeight / img.naturalWidth;
      const width = targetWidth;
      const height = targetHeight || Math.round(targetWidth * aspect);
      
      // Create canvas and draw
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Could not get canvas 2D context'));
        return;
      }
      
      // White background (SVGs often have transparent bg)
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      
      const dataUrl = canvas.toDataURL('image/png', 0.92);
      URL.revokeObjectURL(url);
      resolve(dataUrl);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load SVG as image. The SVG may contain external references or CORS issues.'));
    };
    
    // Setting crossOrigin is important for canvas taint prevention
    img.crossOrigin = 'anonymous';
    img.src = url;
  });
};

// =============================================
//  Watabou SVG Parser
// =============================================

/**
 * Parses a Watabou-exported SVG to extract features and convert to a usable image.
 * Watabou city generator exports SVGs with labeled groups for districts, buildings, etc.
 */
export const parseWatabouSvg = async (
  svgString: string
): Promise<{ imageDataUrl: string; bounds: { width: number; height: number }; features: MapPin[] }> => {
  const features: MapPin[] = [];
  
  // Parse SVG to extract viewBox dimensions
  const viewBoxMatch = svgString.match(/viewBox="([^"]+)"/);
  let svgWidth = 1000;
  let svgHeight = 1000;
  
  if (viewBoxMatch) {
    const parts = viewBoxMatch[1].split(/[\s,]+/).map(Number);
    if (parts.length >= 4) {
      svgWidth = parts[2];
      svgHeight = parts[3];
    }
  } else {
    // Try width/height attributes
    const widthMatch = svgString.match(/width="(\d+)"/);
    const heightMatch = svgString.match(/height="(\d+)"/);
    if (widthMatch) svgWidth = parseInt(widthMatch[1]);
    if (heightMatch) svgHeight = parseInt(heightMatch[1]);
  }

  // Extract labeled elements (Watabou uses <text> elements for labels)
  const textRegex = /<text[^>]*x="([^"]*)"[^>]*y="([^"]*)"[^>]*>([^<]+)<\/text>/gi;
  let match;
  let idx = 0;
  
  while ((match = textRegex.exec(svgString)) !== null) {
    const x = parseFloat(match[1]);
    const y = parseFloat(match[2]);
    const label = match[3].trim();
    
    if (label && !isNaN(x) && !isNaN(y) && label.length > 1) {
      features.push({
        id: `pin_watabou_${idx++}`,
        map_id: '',
        name: label,
        x,
        y,
        icon: 'custom',
        category: 'custom',
        description: 'Imported from Watabou map generator',
        lore: '',
        dm_notes: '',
        is_revealed: false,
        tags: ['imported'],
        color: '',
        linked_npc_ids: [],
        session_history: [],
      });
    }
  }

  // Convert SVG to PNG
  const imageDataUrl = await parseSvgToPng(svgString, 2048);
  
  return {
    imageDataUrl,
    bounds: { width: svgWidth, height: svgHeight },
    features,
  };
};

// =============================================
//  Pin Creation Helper
// =============================================

/**
 * Creates a generic pin from a click event on an image map
 */
export const createPinAtCoordinates = (
  x: number,
  y: number,
  name = 'New Location',
  category: PinCategory = 'custom'
): MapPin => {
  return {
    id: `pin_${Date.now()}`,
    map_id: '',
    name,
    x,
    y,
    icon: category,
    category,
    description: 'A newly discovered location.',
    lore: '',
    dm_notes: '',
    is_revealed: false,
    tags: [],
    color: '',
    linked_npc_ids: [],
    session_history: [],
  };
};
