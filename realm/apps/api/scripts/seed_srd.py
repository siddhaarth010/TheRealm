import urllib.request
import json
import os
import sys

def fetch_open5e_paginated(endpoint):
    results = []
    url = f"https://api.open5e.com/v1/{endpoint}/?document__slug=wotc-srd"
    print(f"Fetching {endpoint} from Open5e...")
    
    while url:
        print(f"  GET {url}")
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            results.extend(data['results'])
            url = data.get('next')
            
    return results

def main():
    # Define paths
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    srd_data_dir = os.path.join(base_dir, "packages", "shared", "src", "data", "srd")
    
    if not os.path.exists(srd_data_dir):
        os.makedirs(srd_data_dir)
        
    print(f"Data will be saved to: {srd_data_dir}")
    
    # 1. Fetch Monsters
    monsters_raw = fetch_open5e_paginated("monsters")
    monsters_formatted = []
    
    for m in monsters_raw:
        monsters_formatted.append({
            "id": f"srd-monster-{m['slug']}",
            "name": m['name'],
            "size": m['size'],
            "type": m['type'],
            "alignment": m['alignment'],
            "ac": m['armor_class'],
            "hp": m['hit_points'],
            "cr": m.get('cr', '0'),
            "desc": m.get('desc', ''),
            "speed": m.get('speed', {}),
            "strength": m.get('strength', 10),
            "dexterity": m.get('dexterity', 10),
            "constitution": m.get('constitution', 10),
            "intelligence": m.get('intelligence', 10),
            "wisdom": m.get('wisdom', 10),
            "charisma": m.get('charisma', 10),
            "strength_save": m.get('strength_save'),
            "dexterity_save": m.get('dexterity_save'),
            "constitution_save": m.get('constitution_save'),
            "intelligence_save": m.get('intelligence_save'),
            "wisdom_save": m.get('wisdom_save'),
            "charisma_save": m.get('charisma_save'),
            "skills": m.get('skills', {}),
            "damage_vulnerabilities": m.get('damage_vulnerabilities', ''),
            "damage_resistances": m.get('damage_resistances', ''),
            "damage_immunities": m.get('damage_immunities', ''),
            "condition_immunities": m.get('condition_immunities', ''),
            "senses": m.get('senses', ''),
            "languages": m.get('languages', ''),
            "actions": m.get('actions', []),
            "special_abilities": m.get('special_abilities', []),
            "legendary_actions": m.get('legendary_actions', []),
            "is_srd": True
        })
        
    with open(os.path.join(srd_data_dir, "monsters.json"), "w", encoding="utf-8") as f:
        json.dump(monsters_formatted, f, indent=2)
    print(f"Saved {len(monsters_formatted)} monsters to monsters.json")

    # 2. Fetch Spells
    spells_raw = fetch_open5e_paginated("spells")
    spells_formatted = []
    
    for s in spells_raw:
        # Open5e level is sometimes "Cantrip" or an int
        level = 0 if "Cantrip" in s['level'] else int(''.join(filter(str.isdigit, s['level'])) or 0)
        dnd_class_raw = s.get('dnd_class', [])
        if isinstance(dnd_class_raw, str):
            classes = [c.strip() for c in dnd_class_raw.split(',')]
        elif isinstance(dnd_class_raw, list) and len(dnd_class_raw) > 0 and isinstance(dnd_class_raw[0], dict):
            classes = [c['name'] for c in dnd_class_raw]
        else:
            classes = dnd_class_raw
            
        spells_formatted.append({
            "id": f"srd-spell-{s['slug']}",
            "name": s['name'],
            "level": level,
            "school": s['school'],
            "classes": classes,
            "description": s['desc'],
            "casting_time": s.get('casting_time', ''),
            "range": s.get('range', ''),
            "components": s.get('components', ''),
            "material": s.get('material', ''),
            "duration": s.get('duration', ''),
            "is_srd": True
        })
        
    with open(os.path.join(srd_data_dir, "spells.json"), "w", encoding="utf-8") as f:
        json.dump(spells_formatted, f, indent=2)
    print(f"Saved {len(spells_formatted)} spells to spells.json")

    # 3. Fetch Magic Items
    items_raw = fetch_open5e_paginated("magicitems")
    items_formatted = []
    
    for i in items_raw:
        items_formatted.append({
            "id": f"srd-item-{i['slug']}",
            "name": i['name'],
            "type": i['type'],
            "rarity": i['rarity'],
            "requires_attunement": i['requires_attunement'] == "requires attunement",
            "description": i['desc'],
            "is_srd": True
        })
        
    with open(os.path.join(srd_data_dir, "items.json"), "w", encoding="utf-8") as f:
        json.dump(items_formatted, f, indent=2)
    print(f"Saved {len(items_formatted)} items to items.json")
    
    print("SRD Data seeding complete!")

if __name__ == "__main__":
    main()
