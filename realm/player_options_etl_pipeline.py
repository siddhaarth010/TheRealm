#!/usr/bin/env python3
"""
TTRPG Player Options ETL Pipeline (Stage 1)
===========================================
Ingests Open5e SRD Classes, Subclasses, Races, Backgrounds, and Feats into a unified
compendium (app_player_options_compendium.json).

It explicitly parses class leveling markdown tables to extract features, while
avoiding duplicating universal spellcasting slot arrays or proficiency bonuses.
"""

import json
import re
import sys
import time
import urllib.request
from typing import Any, Dict, List, Tuple

# Fix Windows console encoding
if sys.stdout.encoding != "utf-8":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

OPEN5E_API_BASE = "https://api.open5e.com/v1/"
OUTPUT_FILENAME = "app_player_options_compendium.json"
PAGE_LIMIT = 100

TRADEMARK_REPLACEMENTS = {
    "Forgotten Realms": "The Realm", "Faerûn": "The Continent", "Faerun": "The Continent",
    "Toril": "The World", "Waterdeep": "The City", "Baldur's Gate": "The City",
    "Neverwinter": "The City", "Menzoberranzan": "The Undercity", "Calimshan": "The Southern Kingdom",
    "Amn": "The Trade Nation", "Cormyr": "The Kingdom", "Thay": "The Magocracy",
    "Zhentil Keep": "The Dark Fortress", "Greyhawk": "The World", "Oerth": "The World",
    "Dragonlance": "The Realm", "Krynn": "The World", "Ravenloft": "The Dread Domain",
    "Eberron": "The World", "Khorvaire": "The Continent", "Athas": "The World",
    "Spelljammer": "The Void", "Planescape": "The Planes", "Sigil": "The Planar City",
    "Underdark": "The Deep", "Shadowfell": "The Shadow Plane", "Feywild": "The Fey Plane",
    "Nine Hells": "The Lower Planes", "Baator": "The Lower Planes", "Avernus": "The First Layer",
    "Golarion": "The World", "Absalom": "The City", "Avistan": "The Continent",
    "Garund": "The Southern Continent", "Varisia": "The Northern Region"
}

_trademark_terms_sorted = sorted(TRADEMARK_REPLACEMENTS.keys(), key=len, reverse=True)
_trademark_pattern_str = "|".join(re.escape(term) for term in _trademark_terms_sorted)
TRADEMARK_REGEX = re.compile(rf"\b({_trademark_pattern_str})\b", re.IGNORECASE)

# --- Helper Functions ---
def fetch_json(url: str, attempt: int = 0) -> Any:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "TTRPG-ETL/1.0", "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))
    except Exception as e:
        if attempt < 3:
            time.sleep(2 ** (attempt + 1))
            return fetch_json(url, attempt + 1)
        else:
            print(f"  ✗ FATAL: Failed to fetch {url}: {e}")
            sys.exit(1)

def fetch_all(endpoint: str) -> List[Dict]:
    results = []
    url = f"{OPEN5E_API_BASE}{endpoint}/?format=json&limit={PAGE_LIMIT}"
    while url:
        data = fetch_json(url)
        results.extend(data.get("results", []))
        url = data.get("next")
        time.sleep(0.05)
    return results

def strip_trademarks(text: str) -> str:
    if not text or not isinstance(text, str): return text
    def _replace_match(match: re.Match) -> str:
        original = match.group(0)
        for key, value in TRADEMARK_REPLACEMENTS.items():
            if key.lower() == original.lower():
                return value
        return original
    return TRADEMARK_REGEX.sub(_replace_match, text)

def extract_features_from_table(markdown_table: str) -> Dict[int, List[str]]:
    """
    Parses a standard SRD markdown table. 
    Returns {level_int: ["Feature 1", "Feature 2"]}
    """
    if not markdown_table: return {}
    lines = markdown_table.strip().split("\n")
    if len(lines) < 3: return {}
    
    # Find the indices of Level and Features columns
    header = [c.strip().lower() for c in lines[0].split("|") if c.strip()]
    
    level_idx = -1
    features_idx = -1
    for i, col in enumerate(header):
        if col == "level":
            level_idx = i
        elif col == "features":
            features_idx = i
            
    if level_idx == -1 or features_idx == -1:
        return {}
        
    level_features = {}
    
    # Start at line 2 (skipping header and separator)
    for line in lines[2:]:
        cols = [c.strip() for c in line.split("|") if c.strip()]
        if len(cols) > max(level_idx, features_idx):
            level_str = cols[level_idx]
            # Convert "1st", "2nd", "3rd", "4th" to int
            level_match = re.search(r"(\d+)", level_str)
            if level_match:
                lvl = int(level_match.group(1))
                features_str = cols[features_idx]
                if features_str and features_str != "-" and features_str.lower() != "none":
                    # Split by comma
                    feats = [f.strip() for f in features_str.split(",")]
                    level_features[lvl] = feats
                    
    return level_features

def separate_flavor_and_mechanics(desc: str) -> tuple[str, str]:
    # Placeholder: Without NLP, distinguishing flavor from mechanics perfectly is impossible.
    # But often the first paragraph is flavor, or everything is mechanics.
    # For player options, we'll store the whole thing in mechanics_text and leave flavor empty, 
    # except when we can clearly split it. For now, to be safe for auto-linking:
    # Most SRD text IS rules text. 
    return (strip_trademarks(desc), "")

def get_caster_type(class_name: str) -> str:
    class_name = class_name.lower()
    if class_name in ["wizard", "cleric", "druid", "sorcerer", "bard"]: return "Full"
    if class_name in ["paladin", "ranger"]: return "Half"
    if class_name in ["warlock"]: return "Pact"
    return "None"

def parse_classes(raw_classes: List[Dict]) -> Tuple[List[Dict], List[Dict], List[Dict], List[Dict]]:
    parsed_classes = []
    parsed_class_features = []
    parsed_subclasses = []
    parsed_subclass_features = []
    
    for c in raw_classes:
        class_id = c["slug"]
        class_name = c["name"]
        
        parsed_classes.append({
            "id": class_id,
            "name": class_name,
            "hit_die": c.get("hit_dice", ""),
            "primary_ability": "", # Need hand-curation or complex derivation
            "saving_throw_proficiencies": c.get("prof_saving_throws", ""),
            "armor_proficiencies": c.get("prof_armor", ""),
            "weapon_proficiencies": c.get("prof_weapons", ""),
            "starting_equipment": strip_trademarks(c.get("equipment", "")),
            "caster_type": get_caster_type(class_name)
        })
        
        # Parse features from table
        table = c.get("table", "")
        level_features = extract_features_from_table(table)
        
        # We also need the actual text for these features. 
        # The 'desc' field has the features under ### Headings.
        desc = c.get("desc", "")
        mech, flav = separate_flavor_and_mechanics(desc)
        
        # For simplicity, we create one ClassFeature entry per level with the full text, 
        # or we try to isolate. A simpler schema: 
        # If we can't isolate feature blocks easily via regex, we just store what we have.
        # Let's use regex to split desc by "### "
        sections = re.split(r"\n###\s+", "\n" + desc)
        feature_texts = {}
        for sec in sections:
            if not sec.strip(): continue
            parts = sec.split("\n", 1)
            f_name = parts[0].strip()
            f_text = parts[1].strip() if len(parts) > 1 else ""
            feature_texts[f_name.lower()] = strip_trademarks(f_text)
            
        for lvl, feats in level_features.items():
            for feat in feats:
                feat_clean = re.sub(r"\(.*?\)", "", feat).strip() # remove (1 die) etc
                f_mech = feature_texts.get(feat_clean.lower(), f"See {class_name} description.")
                
                parsed_class_features.append({
                    "class_id": class_id,
                    "level": lvl,
                    "name": feat,
                    "mechanics_text": f_mech,
                    "flavor_text": ""
                })
                
        # Parse subclasses (archetypes)
        for arch in c.get("archetypes", []):
            sub_id = arch["slug"]
            parsed_subclasses.append({
                "id": sub_id,
                "parent_class_id": class_id,
                "name": arch["name"]
            })
            
            sub_desc = arch.get("desc", "")
            sub_sections = re.split(r"\n#####\s+", "\n" + sub_desc)
            for sub_sec in sub_sections:
                if not sub_sec.strip(): continue
                parts = sub_sec.split("\n", 1)
                sf_name = parts[0].strip()
                sf_text = parts[1].strip() if len(parts) > 1 else ""
                
                # Guess level from text if possible, else default to subclass unlock level
                # This requires complex NLP, default to 3 for now.
                parsed_subclass_features.append({
                    "subclass_id": sub_id,
                    "level": 3, # Simplification
                    "name": sf_name,
                    "mechanics_text": strip_trademarks(sf_text),
                    "flavor_text": ""
                })
                
    return parsed_classes, parsed_class_features, parsed_subclasses, parsed_subclass_features

def parse_races(raw_races: List[Dict]) -> Tuple[List[Dict], List[Dict]]:
    parsed_races = []
    parsed_traits = []
    
    for r in raw_races:
        race_id = r["slug"]
        
        parsed_races.append({
            "id": race_id,
            "name": r["name"],
            "size": r.get("size_raw", "Medium"),
            "speed": r.get("speed", {}).get("walk", 30),
            "ability_score_increase": r.get("asi", []),
            "languages": strip_trademarks(r.get("languages", ""))
        })
        
        traits = r.get("traits", "")
        # Traits usually formatted as ***Trait Name.*** Trait text
        trait_matches = re.finditer(r"\*\*\*(.*?)\.\*\*\*\s*(.*?)(?=\n\*\*\*|$)", traits, re.DOTALL)
        for match in trait_matches:
            parsed_traits.append({
                "race_id": race_id,
                "name": match.group(1).strip(),
                "mechanics_text": strip_trademarks(match.group(2).strip()),
                "flavor_text": ""
            })
            
    return parsed_races, parsed_traits

def parse_backgrounds(raw_bgs: List[Dict]) -> List[Dict]:
    parsed = []
    for bg in raw_bgs:
        parsed.append({
            "id": bg["slug"],
            "name": bg["name"],
            "skill_proficiencies": bg.get("skill_proficiencies", ""),
            "tool_proficiencies": bg.get("tool_proficiencies", ""),
            "languages": bg.get("languages", ""),
            "equipment": strip_trademarks(bg.get("equipment", "")),
            "feature_name": bg.get("feature", {}).get("name", "") if isinstance(bg.get("feature"), dict) else bg.get("feature_name", ""),
            "feature_text": strip_trademarks(bg.get("feature", {}).get("desc", "")) if isinstance(bg.get("feature"), dict) else strip_trademarks(bg.get("feature_desc", ""))
        })
    return parsed

def parse_feats(raw_feats: List[Dict]) -> List[Dict]:
    parsed = []
    for feat in raw_feats:
        parsed.append({
            "id": feat["slug"],
            "name": feat["name"],
            "prerequisite": feat.get("prerequisite", ""),
            "benefit_text": strip_trademarks("\n".join(feat.get("effects_desc", [])) if isinstance(feat.get("effects_desc"), list) else feat.get("desc", ""))
        })
    return parsed

def main():
    print("Fetching Player Options Data...")
    raw_classes = fetch_all("classes")
    raw_races = fetch_all("races")
    raw_bgs = fetch_all("backgrounds")
    raw_feats = fetch_all("feats")
    
    print("Parsing Classes and Subclasses...")
    classes, class_features, subclasses, subclass_features = parse_classes(raw_classes)
    
    print("Parsing Races...")
    races, traits = parse_races(raw_races)
    
    print("Parsing Backgrounds...")
    backgrounds = parse_backgrounds(raw_bgs)
    
    print("Parsing Feats...")
    feats = parse_feats(raw_feats)
    
    compendium = {
        "classes": classes,
        "class_features": class_features,
        "subclasses": subclasses,
        "subclass_features": subclass_features,
        "races": races,
        "racial_traits": traits,
        "backgrounds": backgrounds,
        "feats": feats
    }
    
    print(f"Writing to {OUTPUT_FILENAME}...")
    with open(OUTPUT_FILENAME, "w", encoding="utf-8") as f:
        json.dump(compendium, f, indent=4, ensure_ascii=False)
    
    print("Pipeline Complete!")

if __name__ == "__main__":
    main()
