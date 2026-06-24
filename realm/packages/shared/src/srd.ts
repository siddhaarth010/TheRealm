import monstersJson from './data/srd/monsters.json';
import spellsJson from './data/srd/spells.json';
import itemsJson from './data/srd/items.json';
import pregensJson from './data/srd/pregens.json';

import { HomebrewMonster, HomebrewSpell, HomebrewItem } from './index';

export const SRD_MONSTERS = monstersJson as unknown as HomebrewMonster[];
export const SRD_SPELLS = spellsJson as unknown as HomebrewSpell[];
export const SRD_ITEMS = itemsJson as unknown as HomebrewItem[];
export const SRD_PREGENS = pregensJson as any[];
