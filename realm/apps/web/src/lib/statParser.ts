export interface ParsedStats {
  name: string;
  ac: number;
  hp: number;
  speed: string;
  stats: {
    str: number;
    dex: number;
    con: number;
    int: number;
    wis: number;
    cha: number;
  };
}

export function parseStatBlock(text: string): ParsedStats {
  const result: ParsedStats = {
    name: "Unknown Entity",
    ac: 10,
    hp: 10,
    speed: "30 ft.",
    stats: {
      str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10
    }
  };

  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length > 0) {
    result.name = lines[0]; // Assume first line is name
  }

  // Regex extractors
  const acMatch = text.match(/Armor Class\s*(\d+)/i);
  if (acMatch) result.ac = parseInt(acMatch[1], 10);

  const hpMatch = text.match(/Hit Points\s*(\d+)/i);
  if (hpMatch) result.hp = parseInt(hpMatch[1], 10);

  const speedMatch = text.match(/Speed\s*([^A-Z\n]+)/i);
  if (speedMatch) result.speed = speedMatch[1].trim();

  // Extract STR DEX CON INT WIS CHA
  const statsRegex = /STR\s*DEX\s*CON\s*INT\s*WIS\s*CHA[\s\S]*?(\d+)[^0-9]*(\d+)[^0-9]*(\d+)[^0-9]*(\d+)[^0-9]*(\d+)[^0-9]*(\d+)/i;
  const statsMatch = text.match(statsRegex);
  if (statsMatch) {
    result.stats.str = parseInt(statsMatch[1], 10);
    result.stats.dex = parseInt(statsMatch[2], 10);
    result.stats.con = parseInt(statsMatch[3], 10);
    result.stats.int = parseInt(statsMatch[4], 10);
    result.stats.wis = parseInt(statsMatch[5], 10);
    result.stats.cha = parseInt(statsMatch[6], 10);
  }

  return result;
}
