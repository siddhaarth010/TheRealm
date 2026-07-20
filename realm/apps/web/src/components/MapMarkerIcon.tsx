'use client';

import { PinCategory } from '@realm/shared';

/**
 * SVG-based map marker icons for each pin category.
 * Uses inline SVG for crisp rendering at any zoom level.
 */

interface MarkerConfig {
  svg: string;
  defaultColor: string;
  label: string;
}

const MARKER_CONFIGS: Record<PinCategory, MarkerConfig> = {
  capital: {
    label: 'Capital',
    defaultColor: '#f59e0b',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <path d="M14 7 L16 12 L21 12 L17 15.5 L18.5 21 L14 17.5 L9.5 21 L11 15.5 L7 12 L12 12 Z" fill="#fff" fill-opacity="0.9"/>
    </svg>`,
  },
  city: {
    label: 'City',
    defaultColor: '#3b82f6',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <rect x="8" y="9" width="4" height="10" rx="0.5" fill="#fff" fill-opacity="0.9"/>
      <rect x="13" y="7" width="4" height="12" rx="0.5" fill="#fff" fill-opacity="0.9"/>
      <rect x="18" y="11" width="3" height="8" rx="0.5" fill="#fff" fill-opacity="0.9"/>
    </svg>`,
  },
  dungeon: {
    label: 'Dungeon',
    defaultColor: '#ef4444',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <circle cx="11" cy="12" r="2" fill="#fff" fill-opacity="0.9"/>
      <circle cx="17" cy="12" r="2" fill="#fff" fill-opacity="0.9"/>
      <path d="M9 17 Q14 21 19 17" stroke="#fff" stroke-width="1.5" fill="none" stroke-opacity="0.9"/>
    </svg>`,
  },
  forest: {
    label: 'Forest',
    defaultColor: '#22c55e',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <path d="M14 6 L18 13 H10 Z" fill="#fff" fill-opacity="0.9"/>
      <path d="M14 10 L19 18 H9 Z" fill="#fff" fill-opacity="0.7"/>
      <rect x="13" y="18" width="2" height="3" fill="#fff" fill-opacity="0.9"/>
    </svg>`,
  },
  tavern: {
    label: 'Tavern',
    defaultColor: '#a855f7',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <path d="M9 10 L9 20 H19 V10" stroke="#fff" stroke-width="1.5" fill="none" stroke-opacity="0.9"/>
      <path d="M8 10 H20" stroke="#fff" stroke-width="2" stroke-opacity="0.9"/>
      <path d="M12 10 V7 H16 V10" stroke="#fff" stroke-width="1" fill="none" stroke-opacity="0.7"/>
    </svg>`,
  },
  temple: {
    label: 'Temple',
    defaultColor: '#eab308',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <path d="M14 6 L20 12 H8 Z" fill="#fff" fill-opacity="0.9"/>
      <rect x="9" y="12" width="2" height="8" fill="#fff" fill-opacity="0.9"/>
      <rect x="17" y="12" width="2" height="8" fill="#fff" fill-opacity="0.9"/>
      <rect x="12" y="14" width="4" height="6" fill="#fff" fill-opacity="0.7"/>
    </svg>`,
  },
  ruins: {
    label: 'Ruins',
    defaultColor: '#78716c',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <rect x="8" y="10" width="3" height="7" fill="#fff" fill-opacity="0.9" transform="rotate(-5 9.5 13.5)"/>
      <rect x="12" y="8" width="3" height="9" fill="#fff" fill-opacity="0.7" transform="rotate(3 13.5 12.5)"/>
      <rect x="17" y="11" width="3" height="6" fill="#fff" fill-opacity="0.9" transform="rotate(-8 18.5 14)"/>
      <line x1="7" y1="19" x2="21" y2="19" stroke="#fff" stroke-width="1.5" stroke-opacity="0.6" stroke-dasharray="2,2"/>
    </svg>`,
  },
  quest: {
    label: 'Quest',
    defaultColor: '#f97316',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <text x="14" y="19" text-anchor="middle" fill="#fff" font-size="14" font-weight="bold" font-family="serif">!</text>
    </svg>`,
  },
  encounter: {
    label: 'Encounter',
    defaultColor: '#dc2626',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <path d="M10 9 L14 7 L18 9 L14 21 Z" fill="#fff" fill-opacity="0.9"/>
      <path d="M8 14 L14 11 L20 14 L14 17 Z" fill="#fff" fill-opacity="0.7"/>
    </svg>`,
  },
  custom: {
    label: 'Location',
    defaultColor: '#64748b',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 28 36">
      <path d="M14 0 C6.3 0 0 6.3 0 14 C0 24.5 14 36 14 36 S28 24.5 28 14 C28 6.3 21.7 0 14 0Z" fill="{{COLOR}}" stroke="#000" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="9" fill="#000" fill-opacity="0.2"/>
      <circle cx="14" cy="14" r="4" fill="#fff" fill-opacity="0.9"/>
    </svg>`,
  },
};

/**
 * Generates the HTML string for a beautiful SVG-based marker for the given pin category.
 */
export function getMapMarkerIconHtml(
  category: PinCategory,
  isRevealed: boolean,
  customColor?: string
): string {
  const config = MARKER_CONFIGS[category] || MARKER_CONFIGS.custom;
  const color = customColor || config.defaultColor;
  const svgHtml = config.svg.replace(/\{\{COLOR\}\}/g, color);

  const opacity = isRevealed ? 1 : 0.5;
  const filter = isRevealed ? 'none' : 'saturate(0.3)';

  return `<div style="
      opacity: ${opacity}; 
      filter: ${filter}; 
      transition: all 0.3s ease;
      transform-origin: bottom center;
      cursor: pointer;
      position: relative;
    ">${svgHtml}${!isRevealed ? '<div style="position:absolute;top:-4px;right:-4px;width:10px;height:10px;background:#ef4444;border:1.5px solid #000;border-radius:50%;"></div>' : ''}</div>`;
}

/**
 * Returns the default color for a pin category
 */
export function getMarkerColor(category: PinCategory): string {
  return MARKER_CONFIGS[category]?.defaultColor || MARKER_CONFIGS.custom.defaultColor;
}

/**
 * Returns the label for a pin category
 */
export function getMarkerLabel(category: PinCategory): string {
  return MARKER_CONFIGS[category]?.label || 'Location';
}

/**
 * Returns all available pin categories with their metadata
 */
export function getAllCategories(): { category: PinCategory; label: string; color: string }[] {
  return (Object.keys(MARKER_CONFIGS) as PinCategory[]).map(cat => ({
    category: cat,
    label: MARKER_CONFIGS[cat].label,
    color: MARKER_CONFIGS[cat].defaultColor,
  }));
}
