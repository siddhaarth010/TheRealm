import { MapPin } from './index';

/**
 * Utility functions for handling and parsing Azgaar's Fantasy Map Generator `.map` files.
 * Since V1 focuses on simplicity, this parser extracts basic "Burg" (city) markers from
 * the JSON payload embedded in or exported alongside the map data.
 */

export const parseAzgaarMap = async (file: File): Promise<MapPin[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const pins: MapPin[] = [];

        // If it's a standard JSON array, try parsing it directly
        if (content.trim().startsWith('[')) {
          const data = JSON.parse(content);
          
          // Azgaar data structures often have different arrays at different indices.
          // Burgs (cities) are typically found in one of these structures.
          data.forEach((element: any) => {
            if (element && typeof element === 'object') {
              // Extract Burgs if available
              if (element.burgs && Array.isArray(element.burgs)) {
                element.burgs.forEach((burg: any) => {
                  if (burg && burg.name && burg.x && burg.y) {
                    pins.push({
                      id: `pin_azgaar_${burg.i || Math.random().toString(36).substring(7)}`,
                      map_id: '',
                      name: burg.name,
                      x: burg.x,
                      y: burg.y,
                      icon: burg.capital ? 'capital' : 'city',
                      description: `Population: ${burg.population || 'Unknown'}`,
                      dm_notes: '',
                      is_revealed: false,
                    });
                  }
                });
              }
            }
          });
        } else {
          // If the file is not a direct JSON array, we can attempt to extract JSON blocks
          // from the raw .map file (which may contain an SVG and then delimited data).
          // For V1, we'll keep it simple and return an empty array if parsing fails.
          console.warn("Could not find standard JSON structure in the provided .map file.");
        }

        resolve(pins);
      } catch (err) {
        console.error("Error parsing Azgaar map data:", err);
        // Resolve with empty pins rather than rejecting so the app can fallback to image mode
        resolve([]);
      }
    };

    reader.onerror = () => {
      reject(new Error("Failed to read the map file"));
    };

    reader.readAsText(file);
  });
};

/**
 * Creates a generic pin from a click event on an image map
 */
export const createPinAtCoordinates = (x: number, y: number, name = "New Location"): MapPin => {
  return {
    id: `pin_${Date.now()}`,
    map_id: '',
    name,
    x,
    y,
    icon: 'custom',
    description: 'A newly discovered location.',
    dm_notes: '',
    is_revealed: false,
    session_history: []
  };
};
