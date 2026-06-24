#!/usr/bin/env python3
"""
TTRPG Rules & Mechanics ETL Pipeline
====================================
Ingests Open5e SRD rules, conditions, spells, and equipment into a unified
compendium (app_rules_compendium.json) with legal sanitization (PI bans and 
Trademark replacements).

Data Sources:
  - Open5e v2 API: https://api.open5e.com/v2/

Output:
  app_rules_compendium.json (pretty-printed, indent=4)
"""

import json
import re
import sys
import time
import urllib.request
import urllib.error
from typing import Any, Dict, List, Tuple

# Fix Windows console encoding
if sys.stdout.encoding != "utf-8":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")


# =============================================================================
# MODULE 1: CONSTANTS & CONFIGURATION
# =============================================================================

OPEN5E_API_BASE = "https://api.open5e.com/v2/"
OPEN5E_PAGE_SIZE = 100
REQUEST_DELAY_SECONDS = 0.05
MAX_RETRIES = 3
RETRY_BACKOFF_BASE = 2
OUTPUT_FILENAME = "app_rules_compendium.json"

ENDPOINTS_TO_FETCH = {
    "Condition": "conditions",
    "Spell": "spells",
    "Weapon": "weapons",
    "Armor": "armor",
    "Magic Item": "magicitems",
    "Rule Section": "sections"
}

# --- Legal Compliance (Same as Monster ETL) ---
BANNED_PRODUCT_IDENTITY_NAMES = [
    "beholder", "death tyrant", "gauth", "gazer", "eye of the deep", "spectator",
    "mind flayer", "illithid", "elder brain", "ulitharid", "alhoon", "mindwitness",
    "neothelid", "intellect devourer", "carrion crawler", "displacer beast",
    "umber hulk", "yuan-ti", "yuan ti", "slaad", "slaadi", "githyanki", "githzerai",
    "gith", "kuo-toa", "kuo toa"
]

_banned_pattern_str = "|".join(re.escape(name) for name in BANNED_PRODUCT_IDENTITY_NAMES)
BANNED_REGEX = re.compile(rf"\b({_banned_pattern_str})\b", re.IGNORECASE)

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


# =============================================================================
# MODULE 2: DATA INGESTION
# =============================================================================

def fetch_json(url: str, attempt: int = 0) -> Any:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "TTRPG-ETL/1.0", "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as response:
            return json.loads(response.read().decode("utf-8"))
    except Exception as e:
        if attempt < MAX_RETRIES:
            wait = RETRY_BACKOFF_BASE ** (attempt + 1)
            time.sleep(wait)
            return fetch_json(url, attempt + 1)
        else:
            print(f"  ✗ FATAL: Failed to fetch {url}: {e}")
            sys.exit(1)

def ingest_open5e_endpoint(endpoint_name: str, entry_type: str) -> List[Dict]:
    api_version = "v1" if endpoint_name == "sections" else "v2"
    print(f"  → Fetching {entry_type}s (/{api_version}/{endpoint_name}/)...")
    results = []
    
    # Base URL depends on version
    base_url = "https://api.open5e.com/v1/" if api_version == "v1" else OPEN5E_API_BASE
    url = f"{base_url}{endpoint_name}/?format=json&limit={OPEN5E_PAGE_SIZE}"
    
    first_page = fetch_json(url)
    total_count = first_page.get("count", 0)
    results.extend(first_page.get("results", []))
    next_url = first_page.get("next")
    
    while next_url:
        time.sleep(REQUEST_DELAY_SECONDS)
        page_data = fetch_json(next_url)
        results.extend(page_data.get("results", []))
        next_url = page_data.get("next")
        
    print(f"  ✓ Fetched {len(results)} {entry_type} entries.")
    return results


# =============================================================================
# MODULE 3: LEGAL COMPLIANCE
# =============================================================================

def apply_trademark_replacements(text: str) -> str:
    if not text or not isinstance(text, str):
        return text
    def _replace_match(match: re.Match) -> str:
        original = match.group(0)
        for key, value in TRADEMARK_REPLACEMENTS.items():
            if key.lower() == original.lower():
                return value
        return original
    return TRADEMARK_REGEX.sub(_replace_match, text)

def sanitize_dict(data: Dict) -> Dict:
    sanitized = {}
    for key, value in data.items():
        if isinstance(value, dict):
            sanitized[key] = sanitize_dict(value)
        elif isinstance(value, list):
            sanitized[key] = [sanitize_dict(item) if isinstance(item, dict) else (apply_trademark_replacements(item) if isinstance(item, str) else item) for item in value]
        elif isinstance(value, str):
            sanitized[key] = apply_trademark_replacements(value)
        else:
            sanitized[key] = value
    return sanitized

def filter_and_sanitize(raw_entries: List[Dict], entry_type: str) -> Tuple[List[Dict], List[str]]:
    filtered = []
    skipped = []
    for entry in raw_entries:
        name = entry.get("name", "Unknown")
        # For spells/items, ban PI
        if bool(BANNED_REGEX.search(name)):
            skipped.append(name)
            continue
            
        sanitized = sanitize_dict(entry)
        filtered.append(sanitized)
    return filtered, skipped


# =============================================================================
# MODULE 4: SCHEMA TRANSFORMATION
# =============================================================================

def safe_str(val: Any) -> str:
    if not val: return ""
    return str(val)

def generate_template_id(entry_type: str, name: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")
    type_prefix = re.sub(r"[^a-z0-9]+", "_", entry_type.lower()).strip("_")
    return f"open5e_{type_prefix}_{slug}"

def transform_entry(raw: Dict, entry_type: str) -> Dict:
    name = raw.get("name", "Unknown")
    desc = raw.get("desc", "")
    
    structured_data = {}
    
    if entry_type == "Spell":
        structured_data = {
            "level": raw.get("level", ""),
            "school": raw.get("school", ""),
            "casting_time": raw.get("casting_time", ""),
            "range": raw.get("range", ""),
            "components": raw.get("components", ""),
            "duration": raw.get("duration", ""),
            "concentration": raw.get("concentration", "no"),
            "ritual": raw.get("ritual", "no"),
            "higher_level": raw.get("higher_level", ""),
            "dnd_class": raw.get("dnd_class", "")
        }
    elif entry_type == "Weapon":
        structured_data = {
            "category": raw.get("category", ""),
            "cost": raw.get("cost", ""),
            "damage_dice": raw.get("damage_dice", ""),
            "damage_type": raw.get("damage_type", ""),
            "weight": raw.get("weight", ""),
            "properties": raw.get("properties", [])
        }
    elif entry_type == "Armor":
        structured_data = {
            "category": raw.get("category", ""),
            "ac_string": raw.get("ac_string", ""),
            "strength_requirement": raw.get("strength_requirement", ""),
            "stealth_disadvantage": raw.get("stealth_disadvantage", False),
            "weight": raw.get("weight", ""),
            "cost": raw.get("cost", "")
        }
    elif entry_type == "Magic Item":
        structured_data = {
            "type": raw.get("type", ""),
            "rarity": raw.get("rarity", ""),
            "requires_attunement": raw.get("requires_attunement", "")
        }

    return {
        "template_id": generate_template_id(entry_type, name),
        "source_system": "Open5e",
        "entry_type": entry_type,
        "core_identity": {
            "name": name,
            "category": raw.get("category", raw.get("school", ""))
        },
        "mechanics_text": desc,
        "structured_data": structured_data
    }


# =============================================================================
# MODULE 5-7: ASSEMBLY & MAIN
# =============================================================================

def deduplicate(entries: List[Dict]) -> List[Dict]:
    seen = {}
    for entry in entries:
        key = entry["template_id"]
        # Keep the one with longest description
        if key in seen:
            if len(entry["mechanics_text"]) > len(seen[key]["mechanics_text"]):
                seen[key] = entry
        else:
            seen[key] = entry
    return list(seen.values())

def main():
    print("╔════════════════════════════════════════════════════════╗")
    print("║  TTRPG RULES & MECHANICS ETL PIPELINE                  ║")
    print("╚════════════════════════════════════════════════════════╝\n")
    
    start_time = time.time()
    compendium = []
    total_skipped = []
    
    for entry_type, endpoint in ENDPOINTS_TO_FETCH.items():
        # 1. Ingest
        raw_data = ingest_open5e_endpoint(endpoint, entry_type)
        
        # 2. Sanitize
        filtered, skipped = filter_and_sanitize(raw_data, entry_type)
        total_skipped.extend(skipped)
        
        # 3. Transform
        for raw in filtered:
            compendium.append(transform_entry(raw, entry_type))
            
    # 4. Assemble
    print("\n  🔄 Deduplicating and Assembling...")
    compendium = deduplicate(compendium)
    compendium.sort(key=lambda x: (x["entry_type"], x["template_id"]))
    
    # 5. Write Output
    with open(OUTPUT_FILENAME, "w", encoding="utf-8") as f:
        json.dump(compendium, f, indent=4, ensure_ascii=False)
        
    elapsed = time.time() - start_time
    print(f"\n  💾 Output written to {OUTPUT_FILENAME}")
    print(f"  📦 Final Compendium Size: {len(compendium)} entries")
    print(f"  ⛔ Skipped due to PI: {len(total_skipped)}")
    print(f"  ⏱  Completed in {elapsed:.1f}s\n")

if __name__ == "__main__":
    main()
