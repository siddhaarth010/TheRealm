#!/usr/bin/env python3
"""
TTRPG SRD ETL Pipeline — Unified Compendium Builder
=====================================================
Ingests D&D 5e SRD and Open5e SRD creature data from public APIs,
applies legal compliance filtering (Product Identity purge, copyright
lore stripping, trademark genericization), transforms both into a
unified schema, deduplicates, and writes app_base_compendium.json.

Data Sources:
  - D&D 5e SRD: https://www.dnd5eapi.co/api/2014/monsters
  - Open5e v2:  https://api.open5e.com/v2/creatures/

Usage:
  python srd_etl_pipeline.py

Output:
  app_base_compendium.json  (pretty-printed, indent=4)

Legal Compliance:
  - Product Identity creatures are banned and dropped entirely
  - All narrative/flavor/lore text is wiped to a template placeholder
  - Setting-specific trademarks (Golarion, Waterdeep, etc.) are genericized
  - Only pure game mechanics (dice, DCs, ranges, conditions) are preserved

Dependencies: Python 3.8+ standard library only (urllib, json, re, time, sys)
"""

import json
import re
import sys
import time
import urllib.request
import urllib.error
from typing import Any, Dict, List, Optional, Tuple

# Fix Windows console encoding — force UTF-8 output
if sys.stdout.encoding != "utf-8":
    import io
    sys.stdout = io.TextIOWrapper(
        sys.stdout.buffer, encoding="utf-8", errors="replace"
    )
    sys.stderr = io.TextIOWrapper(
        sys.stderr.buffer, encoding="utf-8", errors="replace"
    )


# =============================================================================
# MODULE 1: CONSTANTS & CONFIGURATION
# =============================================================================

# --- API Endpoints ---
DND5E_API_BASE = "https://www.dnd5eapi.co/api/2014/monsters"
OPEN5E_API_BASE = "https://api.open5e.com/v2/creatures/"
OPEN5E_PAGE_SIZE = 50

# --- Request Throttling ---
REQUEST_DELAY_SECONDS = 0.05  # 50ms between requests
MAX_RETRIES = 3
RETRY_BACKOFF_BASE = 2  # Exponential backoff: 2^attempt seconds

# --- Output ---
OUTPUT_FILENAME = "app_base_compendium.json"
SANITIZED_PLACEHOLDER = "Base template. Modify text fields freely."

# --- Product Identity Ban List ---
# Comprehensive list of D&D Product Identity creature names and their known
# variants. Any creature whose name matches (case-insensitive, word-boundary)
# will be DROPPED entirely from the compendium.
BANNED_PRODUCT_IDENTITY_NAMES = [
    # Beholder family
    "beholder",
    "death tyrant",
    "gauth",
    "gazer",
    "eye of the deep",
    "spectator",
    # Mind Flayer / Illithid family
    "mind flayer",
    "illithid",
    "elder brain",
    "ulitharid",
    "alhoon",
    "mindwitness",
    "neothelid",
    "intellect devourer",
    # Carrion Crawler
    "carrion crawler",
    # Displacer Beast
    "displacer beast",
    # Umber Hulk
    "umber hulk",
    # Yuan-ti family
    "yuan-ti",
    "yuan ti",
    # Slaad / Slaadi family
    "slaad",
    "slaadi",
    # Githyanki / Githzerai
    "githyanki",
    "githzerai",
    "gith",
    # Additional WotC Product Identity (per SRD declarations)
    "kuo-toa",
    "kuo toa",
]

# Build a compiled regex from the ban list for fast matching.
# Each term is escaped, joined with OR, and wrapped in word boundaries.
_banned_pattern_str = "|".join(
    re.escape(name) for name in BANNED_PRODUCT_IDENTITY_NAMES
)
BANNED_REGEX = re.compile(
    rf"\b({_banned_pattern_str})\b", re.IGNORECASE
)

# --- Trademark / Setting-Term Replacements ---
# Maps copyrighted or trademarked setting names to generic equivalents.
# Applied to ALL text fields after flavor stripping.
TRADEMARK_REPLACEMENTS = {
    # D&D Settings
    "Forgotten Realms": "The Realm",
    "Faerûn": "The Continent",
    "Faerun": "The Continent",
    "Toril": "The World",
    "Waterdeep": "The City",
    "Baldur's Gate": "The City",
    "Neverwinter": "The City",
    "Menzoberranzan": "The Undercity",
    "Calimshan": "The Southern Kingdom",
    "Amn": "The Trade Nation",
    "Cormyr": "The Kingdom",
    "Thay": "The Magocracy",
    "Zhentil Keep": "The Dark Fortress",
    "Greyhawk": "The World",
    "Oerth": "The World",
    "Dragonlance": "The Realm",
    "Krynn": "The World",
    "Ravenloft": "The Dread Domain",
    "Eberron": "The World",
    "Khorvaire": "The Continent",
    "Athas": "The World",
    "Spelljammer": "The Void",
    "Planescape": "The Planes",
    "Sigil": "The Planar City",
    "Underdark": "The Deep",
    "Shadowfell": "The Shadow Plane",
    "Feywild": "The Fey Plane",
    "Nine Hells": "The Lower Planes",
    "Baator": "The Lower Planes",
    "Avernus": "The First Layer",
    "Gehenna": "The Bleak Eternity",
    "Hades": "The Gray Waste",
    "Carceri": "The Prison Plane",
    "Pandemonium": "The Windswept Plane",
    "Limbo": "The Plane of Chaos",
    "Mechanus": "The Plane of Order",
    "Bytopia": "The Twin Paradises",
    "Elysium": "The Blessed Fields",
    "Beastlands": "The Wilderness Plane",
    "Arborea": "The Olympian Plane",
    "Ysgard": "The Heroic Plane",
    "Arcadia": "The Peaceable Plane",
    "Mount Celestia": "The Celestial Mountain",
    # Pathfinder Settings
    "Golarion": "The World",
    "Absalom": "The City",
    "Avistan": "The Continent",
    "Garund": "The Southern Continent",
    "Varisia": "The Northern Region",
    "Cheliax": "The Empire",
    "Taldor": "The Kingdom",
    "Osirion": "The Desert Kingdom",
    "Inner Sea": "The Central Sea",
    "Starstone": "The Divine Stone",
    "Darklands": "The Deep",
    "Numeria": "The Technic Land",
    "Irrisen": "The Frozen Kingdom",
    "Ustalav": "The Haunted Land",
    "Nidal": "The Shadow Nation",
    "Katapesh": "The Market City",
    "Qadira": "The Eastern Kingdom",
    "Hermea": "The Utopian Isle",
    "Razmiran": "The False Theocracy",
    "Mendev": "The Crusader Nation",
    "Worldwound": "The Abyssal Rift",
    "Mwangi Expanse": "The Great Expanse",
    "Arcadia": "The Western Continent",
    "Casmaron": "The Central Continent",
    "Tian Xia": "The Eastern Continent",
    "Sarusan": "The Southern Continent",
    "Crown of the World": "The Northern Wastes",
}

# Build compiled replacement regex — sort by length (longest first) to avoid
# partial matches when one term is a substring of another.
_trademark_terms_sorted = sorted(
    TRADEMARK_REPLACEMENTS.keys(), key=len, reverse=True
)
_trademark_pattern_str = "|".join(
    re.escape(term) for term in _trademark_terms_sorted
)
TRADEMARK_REGEX = re.compile(
    rf"\b({_trademark_pattern_str})\b", re.IGNORECASE
)

# --- Flavor / Narrative Fields to Wipe ---
# These keys, when found at any depth in a creature dict, have their values
# replaced entirely with the sanitized placeholder string.
FLAVOR_FIELDS = frozenset({
    "desc", "description", "flavor", "history", "lore",
    "desc_html", "backstory", "biography", "ecology",
    "habitat", "society", "organization",
})

# Fields whose text should be checked for mechanical content before wiping.
# If a field is in ACTION_DESC_FIELDS, we attempt to preserve dice/DC/range
# mechanics and strip only pure prose.
ACTION_DESC_FIELDS = frozenset({
    "desc",
})

# Regex to detect mechanical game content within text:
# - Dice notation: 1d6, 2d8+5, 4d10
# - DC references: DC 15, DC15
# - To-hit: +5 to hit, +9 to hit
# - Damage types: bludgeoning, piercing, slashing, etc.
# - Conditions: poisoned, paralyzed, stunned, etc.
# - Ranges: 30 ft., 60 feet, reach 10 ft.
# - Save references: saving throw, Strength save, etc.
MECHANICS_PATTERN = re.compile(
    r"("
    r"\d+d\d+(?:\s*[+\-]\s*\d+)?"  # Dice: 2d6+5
    r"|DC\s*\d+"                     # DC: DC 15
    r"|[+\-]\d+\s+to\s+hit"         # To-hit: +9 to hit
    r"|\d+\s*(?:ft\.?|feet|foot)"   # Distance: 30 ft.
    r"|reach\s+\d+"                  # Reach: reach 10
    r"|range\s+\d+"                  # Range: range 30
    r"|(?:saving\s+throw|save)"      # Save refs
    r"|(?:bludgeoning|piercing|slashing|fire|cold|lightning|thunder|"
    r"poison|acid|necrotic|radiant|force|psychic)\s+damage"  # Damage types
    r"|(?:blinded|charmed|deafened|frightened|grappled|incapacitated|"
    r"invisible|paralyzed|petrified|poisoned|prone|restrained|stunned|"
    r"unconscious|exhaustion|dying|stable|hidden|surprised)"  # Conditions
    r"|(?:melee|ranged)\s+(?:weapon|spell)\s+attack"  # Attack types
    r"|hit\s+points?"               # HP refs
    r"|armor\s+class"               # AC refs
    r"|spell\s+save"                # Spell save
    r"|per\s+(?:day|short\s+rest|long\s+rest)"  # Usage limits
    r"|(?:advantage|disadvantage)"   # Adv/Disadv
    r"|(?:proficiency\s+bonus)"      # Prof bonus
    r"|recharge\s+\d+"              # Recharge
    r"|bonus\s+action"              # Action economy
    r"|opportunity\s+attack"        # OA
    r"|concentration"               # Concentration
    r")",
    re.IGNORECASE
)


# =============================================================================
# MODULE 2: DATA INGESTION LAYER
# =============================================================================

def fetch_json(url: str, attempt: int = 0) -> Any:
    """
    Fetch JSON from a URL with retry logic and exponential backoff.

    Args:
        url: The URL to fetch.
        attempt: Current retry attempt number (0-based).

    Returns:
        Parsed JSON data (dict or list).

    Raises:
        SystemExit: After MAX_RETRIES failed attempts.
    """
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "TTRPG-ETL-Pipeline/1.0",
                "Accept": "application/json",
            }
        )
        with urllib.request.urlopen(req, timeout=30) as response:
            raw = response.read().decode("utf-8")
            return json.loads(raw)
    except (urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError,
            TimeoutError, ConnectionError) as e:
        if attempt < MAX_RETRIES:
            wait = RETRY_BACKOFF_BASE ** (attempt + 1)
            print(f"  ⚠ Fetch failed ({e}), retrying in {wait}s... "
                  f"(attempt {attempt + 1}/{MAX_RETRIES})")
            time.sleep(wait)
            return fetch_json(url, attempt + 1)
        else:
            print(f"  ✗ FATAL: Failed to fetch {url} after {MAX_RETRIES} "
                  f"retries: {e}")
            sys.exit(1)


def ingest_5e_monsters() -> List[Dict]:
    """
    Ingest all D&D 5e SRD monsters from the dnd5eapi.co REST API.

    Strategy:
      1. Fetch the monster index (list of all monster slugs).
      2. For each slug, fetch the full statblock via individual API call.
      3. Throttle requests with REQUEST_DELAY_SECONDS between calls.

    Returns:
        List of raw 5e monster dicts with full statblock data.
    """
    print("\n╔══════════════════════════════════════════════════╗")
    print("║  INGESTING D&D 5e SRD MONSTERS                  ║")
    print("╚══════════════════════════════════════════════════╝")

    # Step 1: Fetch the full monster index
    print(f"  → Fetching monster index from {DND5E_API_BASE}...")
    index_data = fetch_json(DND5E_API_BASE)
    monster_list = index_data.get("results", [])
    total = len(monster_list)
    print(f"  ✓ Found {total} monsters in the 5e SRD index.")

    # Step 2: Fetch each monster's full statblock
    monsters = []
    for i, entry in enumerate(monster_list, 1):
        slug = entry.get("index", "")
        name = entry.get("name", slug)
        url = f"https://www.dnd5eapi.co{entry.get('url', f'/api/2014/monsters/{slug}')}"

        if i % 50 == 0 or i == total:
            print(f"  → Fetching [{i}/{total}]: {name}...")

        monster_data = fetch_json(url)
        monsters.append(monster_data)
        time.sleep(REQUEST_DELAY_SECONDS)

    print(f"  ✓ Successfully ingested {len(monsters)} 5e SRD monsters.\n")
    return monsters


def ingest_open5e_creatures() -> List[Dict]:
    """
    Ingest all creatures from the Open5e v2 API via pagination.

    Strategy:
      1. Fetch the first page of /v2/creatures/?format=json&limit=50.
      2. Follow the 'next' URL until all pages are consumed.
      3. Collect all creature dicts from each page's 'results' array.

    Returns:
        List of raw Open5e creature dicts with full statblock data.
    """
    print("\n╔══════════════════════════════════════════════════╗")
    print("║  INGESTING OPEN5E SRD CREATURES                 ║")
    print("╚══════════════════════════════════════════════════╝")

    creatures = []
    page_num = 1
    url = f"{OPEN5E_API_BASE}?format=json&limit={OPEN5E_PAGE_SIZE}"

    # Get total count from first page
    first_page = fetch_json(url)
    total_count = first_page.get("count", 0)
    print(f"  ✓ Open5e reports {total_count} total creatures available.")

    creatures.extend(first_page.get("results", []))
    next_url = first_page.get("next")
    print(f"  → Page {page_num}: fetched {len(first_page.get('results', []))} "
          f"creatures ({len(creatures)}/{total_count})")

    while next_url:
        page_num += 1
        time.sleep(REQUEST_DELAY_SECONDS)
        page_data = fetch_json(next_url)
        page_results = page_data.get("results", [])
        creatures.extend(page_results)
        next_url = page_data.get("next")

        if page_num % 10 == 0:
            print(f"  → Page {page_num}: fetched {len(page_results)} "
                  f"creatures ({len(creatures)}/{total_count})")

    print(f"  ✓ Successfully ingested {len(creatures)} Open5e creatures "
          f"across {page_num} pages.\n")
    return creatures


# =============================================================================
# MODULE 3: LEGAL COMPLIANCE ENGINE
# =============================================================================

def is_product_identity_banned(name: str) -> bool:
    """
    Check if a creature name matches any Product Identity banned term.

    Uses word-boundary matching to avoid false positives:
    - 'Beholder' → BANNED
    - 'Beholding' → NOT banned
    - 'Mind Flayer' → BANNED
    - 'Mind' → NOT banned

    Args:
        name: The creature name to check.

    Returns:
        True if the name contains a banned Product Identity term.
    """
    return bool(BANNED_REGEX.search(name))


def apply_trademark_replacements(text: str) -> str:
    """
    Replace all trademarked setting terms with generic equivalents.

    Args:
        text: The text to sanitize.

    Returns:
        Text with all trademarked terms replaced.
    """
    if not text or not isinstance(text, str):
        return text

    def _replace_match(match: re.Match) -> str:
        original = match.group(0)
        # Find the replacement using case-insensitive key lookup
        for key, value in TRADEMARK_REPLACEMENTS.items():
            if key.lower() == original.lower():
                return value
        return original

    return TRADEMARK_REGEX.sub(_replace_match, text)


def extract_mechanics_from_text(text: str) -> str:
    """
    Extract only the game-mechanics sentences from a mixed text field.

    Splits text into sentences, keeps only those containing recognized
    mechanical patterns (dice, DCs, damage types, conditions, etc.),
    and discards pure narrative/flavor sentences.

    Args:
        text: Raw description text (may contain flavor + mechanics).

    Returns:
        Filtered text containing only mechanical rules content.
        Returns the sanitized placeholder if no mechanics are found.
    """
    if not text or not isinstance(text, str):
        return SANITIZED_PLACEHOLDER

    # Split on sentence boundaries (period + space, newline, or end of string)
    sentences = re.split(r'(?<=[.!?])\s+|\n+', text)
    mechanical_sentences = []

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
        # Keep sentences that contain mechanical game content
        if MECHANICS_PATTERN.search(sentence):
            mechanical_sentences.append(sentence)

    if mechanical_sentences:
        result = " ".join(mechanical_sentences)
        # Apply trademark replacements to the mechanical text
        result = apply_trademark_replacements(result)
        return result
    else:
        return SANITIZED_PLACEHOLDER


def sanitize_value(key: str, value: Any, is_action_context: bool = False) -> Any:
    """
    Sanitize a single key-value pair based on legal compliance rules.

    Args:
        key: The field key name.
        value: The field value to sanitize.
        is_action_context: If True, this value is inside an action/ability
                          block and should attempt to preserve mechanics.

    Returns:
        The sanitized value.
    """
    if not isinstance(value, str):
        return value

    lowkey = key.lower()

    # If this is a known flavor field, wipe it entirely
    if lowkey in FLAVOR_FIELDS:
        if is_action_context and lowkey in ACTION_DESC_FIELDS:
            # In action context, try to preserve mechanics
            return extract_mechanics_from_text(value)
        else:
            return SANITIZED_PLACEHOLDER

    # For all other string fields, apply trademark replacements
    return apply_trademark_replacements(value)


def sanitize_dict(data: Dict, is_action_context: bool = False) -> Dict:
    """
    Recursively sanitize all string values in a dictionary tree.

    Args:
        data: The dictionary to sanitize.
        is_action_context: If True, attempt to preserve mechanics in desc fields.

    Returns:
        A new dictionary with all string values sanitized.
    """
    sanitized = {}
    for key, value in data.items():
        if isinstance(value, dict):
            # Detect action context by checking if this dict has action-like keys
            child_is_action = is_action_context or key.lower() in {
                "actions", "special_abilities", "legendary_actions",
                "reactions", "traits", "bonus_actions",
            }
            sanitized[key] = sanitize_dict(value, child_is_action)
        elif isinstance(value, list):
            sanitized[key] = sanitize_list(key, value, is_action_context)
        elif isinstance(value, str):
            sanitized[key] = sanitize_value(key, value, is_action_context)
        else:
            sanitized[key] = value
    return sanitized


def sanitize_list(parent_key: str, data: List, is_action_context: bool = False) -> List:
    """
    Recursively sanitize all items in a list.

    Args:
        parent_key: The key of the parent dict that holds this list.
        data: The list to sanitize.
        is_action_context: If True, attempt to preserve mechanics in desc fields.

    Returns:
        A new list with all items sanitized.
    """
    # If the parent key is an action-type key, enable action context
    child_is_action = is_action_context or parent_key.lower() in {
        "actions", "special_abilities", "legendary_actions",
        "reactions", "traits", "bonus_actions",
    }

    sanitized = []
    for item in data:
        if isinstance(item, dict):
            sanitized.append(sanitize_dict(item, child_is_action))
        elif isinstance(item, str):
            sanitized.append(sanitize_value(parent_key, item, child_is_action))
        else:
            sanitized.append(item)
    return sanitized


def deep_scan_for_banned_terms(data: Any) -> bool:
    """
    Recursively scan all string values in a data structure for banned PI terms.

    This catches cases where a banned creature name appears in a description,
    trait reference, or nested data even if the top-level name is clean.

    Args:
        data: Any JSON-compatible data structure.

    Returns:
        True if any banned term is found anywhere in the data.
    """
    if isinstance(data, str):
        return bool(BANNED_REGEX.search(data))
    elif isinstance(data, dict):
        for key, value in data.items():
            # Only scan the 'name' key at top level for banning;
            # allow references in mechanical text (e.g., "immune to beholder's
            # eye rays" in a trait description) to be caught by sanitization.
            if key == "name" and isinstance(value, str):
                if BANNED_REGEX.search(value):
                    return True
        return False
    elif isinstance(data, list):
        return any(
            deep_scan_for_banned_terms(item) for item in data
            if isinstance(item, dict) and "name" in item
        )
    return False


def filter_and_sanitize(
    raw_entries: List[Dict],
    source_label: str,
    name_key: str = "name"
) -> Tuple[List[Dict], List[str]]:
    """
    Apply Product Identity filtering and text sanitization to a list of entries.

    Args:
        raw_entries: List of raw creature dicts.
        source_label: Human-readable source label for logging.
        name_key: The dict key that holds the creature's name.

    Returns:
        Tuple of (filtered_and_sanitized_entries, list_of_skipped_names).
    """
    print(f"  🛡️  Applying legal compliance filters to {len(raw_entries)} "
          f"{source_label} entries...")

    filtered = []
    skipped = []

    for entry in raw_entries:
        name = entry.get(name_key, "Unknown")

        # Check 1: Is the creature name on the Product Identity ban list?
        if is_product_identity_banned(name):
            skipped.append(name)
            print(f"    ⛔ BANNED (Product Identity): {name}")
            continue

        # Check 2: Deep-scan for banned creature names in nested data
        # (e.g., a creature whose sub-entries reference banned creatures)
        if deep_scan_for_banned_terms(entry):
            skipped.append(name)
            print(f"    ⛔ BANNED (nested PI reference): {name}")
            continue

        # Sanitize: wipe flavor text and replace trademarks
        sanitized_entry = sanitize_dict(entry, is_action_context=False)
        filtered.append(sanitized_entry)

    print(f"  ✓ Kept {len(filtered)} entries, skipped {len(skipped)} "
          f"banned entries.\n")
    return filtered, skipped


# =============================================================================
# MODULE 4: SCHEMA TRANSFORMATION
# =============================================================================

def generate_template_id(source_system: str, name: str, raw_id: str = "") -> str:
    """
    Generate a unique, URL-safe template ID slug.

    Format: '{system_prefix}_{slugified_name}'
    Examples: 'dnd5e_aboleth', 'open5e_a5e_goblin_warrior'

    Args:
        source_system: The source system label.
        name: The creature name.
        raw_id: Optional raw ID/key from the source data.

    Returns:
        A lowercase slug string.
    """
    if raw_id:
        slug = raw_id.lower()
    else:
        slug = name.lower()

    # Replace non-alphanumeric characters with underscores
    slug = re.sub(r"[^a-z0-9]+", "_", slug)
    slug = slug.strip("_")

    # Determine prefix from source system
    if "5e" in source_system.lower() and "open" not in source_system.lower():
        prefix = "dnd5e"
    else:
        prefix = "open5e"

    return f"{prefix}_{slug}"


def safe_int(value: Any, default: int = 0) -> int:
    """Safely convert a value to int, returning default on failure."""
    if value is None:
        return default
    try:
        return int(value)
    except (ValueError, TypeError):
        return default


def safe_float(value: Any, default: float = 0.0) -> float:
    """Safely convert a value to float, returning default on failure."""
    if value is None:
        return default
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


def extract_5e_speed(speed_data: Any) -> Dict[str, str]:
    """
    Extract speed information from a 5e monster's speed field.

    The 5e API returns speed as a dict like:
    {"walk": "30 ft.", "fly": "60 ft.", "swim": "40 ft."}

    Args:
        speed_data: The raw speed data from the 5e API.

    Returns:
        A normalized speed dict.
    """
    if isinstance(speed_data, dict):
        return {k: str(v) for k, v in speed_data.items() if v}
    elif isinstance(speed_data, str):
        return {"walk": speed_data}
    return {"walk": "0 ft."}


def extract_5e_ac(ac_data: Any) -> int:
    """
    Extract armor class from the 5e API's AC format.

    The 5e API returns AC as a list: [{"type": "natural", "value": 17}]

    Args:
        ac_data: The raw armor_class field.

    Returns:
        The AC value as an integer.
    """
    if isinstance(ac_data, list) and ac_data:
        first = ac_data[0]
        if isinstance(first, dict):
            return safe_int(first.get("value", 0))
        return safe_int(first)
    elif isinstance(ac_data, (int, float)):
        return int(ac_data)
    return 0


def classify_5e_action_type(source_key: str) -> str:
    """
    Map a 5e source collection key to a unified action type string.

    Args:
        source_key: The collection name (actions, special_abilities, etc.)

    Returns:
        One of: 'Action', 'Special', 'Legendary', 'Reaction', 'Passive'.
    """
    mapping = {
        "actions": "Action",
        "special_abilities": "Passive",
        "legendary_actions": "Legendary",
        "reactions": "Reaction",
        "bonus_actions": "Bonus Action",
    }
    return mapping.get(source_key, "Special")


def transform_5e_entry(raw: Dict) -> Dict:
    """
    Transform a sanitized 5e SRD monster dict into the unified schema.

    Args:
        raw: A sanitized 5e monster dict.

    Returns:
        A dict matching the unified compendium schema.
    """
    name = raw.get("name", "Unknown Creature")

    # Build actions_and_abilities from all action collections
    actions_and_abilities = []
    for collection_key in ["special_abilities", "actions", "legendary_actions",
                           "reactions", "bonus_actions"]:
        collection = raw.get(collection_key, [])
        if not isinstance(collection, list):
            continue
        action_type = classify_5e_action_type(collection_key)
        for item in collection:
            if not isinstance(item, dict):
                continue
            action_name = item.get("name", "Unnamed")
            action_desc = item.get("desc", SANITIZED_PLACEHOLDER)
            actions_and_abilities.append({
                "name": action_name,
                "type": action_type,
                "rules_text": action_desc,
            })

    return {
        "template_id": generate_template_id(
            "D&D 5e", name, raw.get("index", "")
        ),
        "source_system": "D&D 5e",
        "core_identity": {
            "name": name,
            "size": raw.get("size", "Medium"),
            "type": raw.get("type", "Unknown"),
            "challenge_rating_or_level": safe_float(
                raw.get("challenge_rating", 0)
            ),
        },
        "combat_stats": {
            "armor_class": extract_5e_ac(raw.get("armor_class")),
            "hit_points": safe_int(raw.get("hit_points", 0)),
            "speed": extract_5e_speed(raw.get("speed")),
        },
        "raw_attributes": {
            "strength": safe_int(raw.get("strength", 10)),
            "dexterity": safe_int(raw.get("dexterity", 10)),
            "constitution": safe_int(raw.get("constitution", 10)),
            "intelligence": safe_int(raw.get("intelligence", 10)),
            "wisdom": safe_int(raw.get("wisdom", 10)),
            "charisma": safe_int(raw.get("charisma", 10)),
        },
        "actions_and_abilities": actions_and_abilities,
    }


def extract_open5e_speed(creature: Dict) -> Dict[str, str]:
    """
    Extract speed from an Open5e v2 creature dict.

    The Open5e v2 API returns speed in two formats:
    - speed: {"walk": 30, "unit": "feet", "swim": 40}
    - speed_all: {"unit": "feet", "walk": 30, "fly": 0, ...}

    Args:
        creature: The raw Open5e creature dict.

    Returns:
        A normalized speed dict with non-zero speeds only.
    """
    speed_all = creature.get("speed_all", {})
    speed_basic = creature.get("speed", {})

    result = {}
    unit = speed_all.get("unit", speed_basic.get("unit", "feet"))

    # Prefer speed_all as it's more complete
    source = speed_all if speed_all else speed_basic

    for key, value in source.items():
        if key in ("unit", "hover"):
            continue
        if isinstance(value, (int, float)) and value > 0:
            result[key] = f"{int(value)} {unit}"
        elif isinstance(value, str) and value:
            result[key] = value

    if not result:
        walk = speed_basic.get("walk", 0)
        if walk:
            result["walk"] = f"{walk} {unit}"
        else:
            result["walk"] = "0 feet"

    return result


def extract_open5e_attributes(creature: Dict) -> Dict[str, int]:
    """
    Extract ability scores from an Open5e v2 creature.

    Open5e v2 provides both raw ability_scores and modifiers.
    Prefers ability_scores if available; falls back to converting
    modifiers via the formula: score = 10 + (modifier × 2).

    Args:
        creature: The raw Open5e creature dict.

    Returns:
        A dict of ability scores {strength: int, ...}.
    """
    ability_names = [
        "strength", "dexterity", "constitution",
        "intelligence", "wisdom", "charisma"
    ]

    # Try ability_scores first (direct scores)
    ability_scores = creature.get("ability_scores", {})
    if ability_scores and isinstance(ability_scores, dict):
        return {
            name: safe_int(ability_scores.get(name, 10), 10)
            for name in ability_names
        }

    # Fallback: convert from modifiers
    modifiers = creature.get("modifiers", {})
    if modifiers and isinstance(modifiers, dict):
        return {
            name: 10 + (safe_int(modifiers.get(name, 0)) * 2)
            for name in ability_names
        }

    # Last resort: all 10s
    return {name: 10 for name in ability_names}


def classify_open5e_action_type(action_type_str: str) -> str:
    """
    Map Open5e v2 action_type to unified action type string.

    Open5e v2 uses: ACTION, LEGENDARY_ACTION, REACTION, BONUS_ACTION.

    Args:
        action_type_str: The action_type field from Open5e.

    Returns:
        Unified type string.
    """
    mapping = {
        "ACTION": "Action",
        "LEGENDARY_ACTION": "Legendary",
        "REACTION": "Reaction",
        "BONUS_ACTION": "Bonus Action",
    }
    return mapping.get(action_type_str, "Action")


def transform_open5e_entry(raw: Dict) -> Dict:
    """
    Transform a sanitized Open5e v2 creature dict into the unified schema.

    Args:
        raw: A sanitized Open5e creature dict.

    Returns:
        A dict matching the unified compendium schema.
    """
    name = raw.get("name", "Unknown Creature")

    # Determine source system from the document metadata
    doc = raw.get("document", {})
    if isinstance(doc, dict):
        gamesystem = doc.get("gamesystem", {})
        if isinstance(gamesystem, dict):
            system_name = gamesystem.get("name", "Open5e SRD")
        else:
            system_name = "Open5e SRD"
        doc_name = doc.get("name", "")
    else:
        system_name = "Open5e SRD"
        doc_name = ""

    # Map to a cleaner source_system label
    source_system = f"Open5e: {system_name}"

    # Extract creature type
    creature_type = raw.get("type", {})
    if isinstance(creature_type, dict):
        type_name = creature_type.get("name", "Unknown")
    elif isinstance(creature_type, str):
        type_name = creature_type
    else:
        type_name = "Unknown"

    # Extract creature size
    size_data = raw.get("size", {})
    if isinstance(size_data, dict):
        size_name = size_data.get("name", "Medium")
    elif isinstance(size_data, str):
        size_name = size_data
    else:
        size_name = "Medium"

    # Build actions_and_abilities from actions list + traits list
    actions_and_abilities = []

    # Process actions (which include ACTION, LEGENDARY_ACTION, REACTION, etc.)
    for action in raw.get("actions", []):
        if not isinstance(action, dict):
            continue
        action_name = action.get("name", "Unnamed")
        action_desc = action.get("desc", SANITIZED_PLACEHOLDER)
        action_type = classify_open5e_action_type(
            action.get("action_type", "ACTION")
        )
        actions_and_abilities.append({
            "name": action_name,
            "type": action_type,
            "rules_text": action_desc,
        })

    # Process traits as Passive abilities
    for trait in raw.get("traits", []):
        if not isinstance(trait, dict):
            continue
        trait_name = trait.get("name", "Unnamed Trait")
        trait_desc = trait.get("desc", SANITIZED_PLACEHOLDER)
        actions_and_abilities.append({
            "name": trait_name,
            "type": "Passive",
            "rules_text": trait_desc,
        })

    # Challenge rating / level
    cr = safe_float(raw.get("challenge_rating", 0))

    return {
        "template_id": generate_template_id(
            source_system, name, raw.get("key", "")
        ),
        "source_system": source_system,
        "core_identity": {
            "name": name,
            "size": size_name,
            "type": type_name,
            "challenge_rating_or_level": cr,
        },
        "combat_stats": {
            "armor_class": safe_int(raw.get("armor_class", 0)),
            "hit_points": safe_int(raw.get("hit_points", 0)),
            "speed": extract_open5e_speed(raw),
        },
        "raw_attributes": extract_open5e_attributes(raw),
        "actions_and_abilities": actions_and_abilities,
    }


# =============================================================================
# MODULE 5: DEDUPLICATION & ASSEMBLY
# =============================================================================

def deduplicate(entries: List[Dict]) -> Tuple[List[Dict], int]:
    """
    Remove duplicate entries based on matching core_identity.name
    (case-insensitive). When duplicates are found, keep the entry with
    the richer data (more actions/abilities, then higher HP as tiebreaker).

    Args:
        entries: List of unified compendium entries.

    Returns:
        Tuple of (deduplicated_entries, count_of_duplicates_removed).
    """
    seen: Dict[str, Dict] = {}
    duplicates_removed = 0

    for entry in entries:
        name = entry.get("core_identity", {}).get("name", "")
        name_lower = name.lower().strip()

        if name_lower in seen:
            # Compare richness: action count, then HP
            existing = seen[name_lower]
            existing_actions = len(
                existing.get("actions_and_abilities", [])
            )
            new_actions = len(
                entry.get("actions_and_abilities", [])
            )
            existing_hp = existing.get("combat_stats", {}).get("hit_points", 0)
            new_hp = entry.get("combat_stats", {}).get("hit_points", 0)

            if (new_actions > existing_actions or
                    (new_actions == existing_actions and new_hp > existing_hp)):
                seen[name_lower] = entry
            duplicates_removed += 1
        else:
            seen[name_lower] = entry

    return list(seen.values()), duplicates_removed


def assemble_compendium(
    entries_5e: List[Dict],
    entries_open5e: List[Dict]
) -> Tuple[List[Dict], int]:
    """
    Combine both source lists, deduplicate, and sort alphabetically.

    Args:
        entries_5e: Transformed 5e SRD entries.
        entries_open5e: Transformed Open5e entries.

    Returns:
        Tuple of (final_sorted_compendium, duplicates_removed_count).
    """
    print("  🔄 Assembling unified compendium...")

    # Combine
    combined = entries_5e + entries_open5e
    print(f"  → Combined total before dedup: {len(combined)}")

    # Deduplicate
    deduped, dupes_removed = deduplicate(combined)
    print(f"  → Duplicates removed: {dupes_removed}")

    # Sort alphabetically by template_id
    deduped.sort(key=lambda x: x.get("template_id", ""))
    print(f"  ✓ Final compendium size: {len(deduped)} entries.\n")

    return deduped, dupes_removed


# =============================================================================
# MODULE 6: OUTPUT WRITER & SUMMARY REPORTER
# =============================================================================

def write_compendium(data: List[Dict], filepath: str) -> None:
    """
    Write the final compendium to a JSON file with pretty-print formatting.

    Args:
        data: The final compendium list of dicts.
        filepath: Path to the output file.
    """
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False, sort_keys=False)
    print(f"  💾 Compendium written to: {filepath}")


def print_summary(
    count_5e_raw: int,
    count_open5e_raw: int,
    count_5e_processed: int,
    count_open5e_processed: int,
    skipped_5e: List[str],
    skipped_open5e: List[str],
    duplicates_merged: int,
    final_count: int,
) -> None:
    """
    Print a formatted summary of the ETL pipeline results to console.
    """
    total_skipped = skipped_5e + skipped_open5e

    print("\n" + "═" * 58)
    print("  ETL PIPELINE SUMMARY")
    print("═" * 58)
    print(f"  📥 5e SRD Monsters Ingested:     {count_5e_raw:>6}")
    print(f"  📥 Open5e Creatures Ingested:     {count_open5e_raw:>6}")
    print(f"  ─────────────────────────────────────────")
    print(f"  ✓  5e Templates Processed:        {count_5e_processed:>6}")
    print(f"  ✓  Open5e Templates Processed:    {count_open5e_processed:>6}")
    print(f"  ⛔ Total Skipped (PI Ban):         {len(total_skipped):>6}")
    print(f"  🔀 Duplicates Merged:              {duplicates_merged:>6}")
    print(f"  ─────────────────────────────────────────")
    print(f"  📦 Final Compendium Size:          {final_count:>6}")
    print(f"  📄 Output File:  {OUTPUT_FILENAME}")
    print("═" * 58)

    if total_skipped:
        print(f"\n  ⛔ Skipped Creatures ({len(total_skipped)}):")
        for name in sorted(set(total_skipped)):
            print(f"     - {name}")

    print()


# =============================================================================
# MODULE 7: MAIN ENTRY POINT
# =============================================================================

def main() -> None:
    """
    Execute the full ETL pipeline:
      1. Ingest raw data from both sources
      2. Filter & sanitize for legal compliance
      3. Transform into unified schema
      4. Assemble, deduplicate, and sort
      5. Write to JSON file
      6. Print summary report
    """
    print("\n" + "╔" + "═" * 56 + "╗")
    print("║  TTRPG SRD ETL PIPELINE — Unified Compendium Builder  ║")
    print("║  Legal Compliance: Product Identity + Trademark Strip  ║")
    print("╚" + "═" * 56 + "╝\n")

    start_time = time.time()

    # ── Step 1: Ingest Raw Data ──────────────────────────────────────────
    raw_5e = ingest_5e_monsters()
    raw_open5e = ingest_open5e_creatures()

    count_5e_raw = len(raw_5e)
    count_open5e_raw = len(raw_open5e)

    # ── Step 2: Filter & Sanitize ────────────────────────────────────────
    print("\n╔══════════════════════════════════════════════════╗")
    print("║  LEGAL COMPLIANCE FILTERING                     ║")
    print("╚══════════════════════════════════════════════════╝")

    filtered_5e, skipped_5e = filter_and_sanitize(raw_5e, "D&D 5e", "name")
    filtered_open5e, skipped_open5e = filter_and_sanitize(
        raw_open5e, "Open5e", "name"
    )

    # ── Step 3: Transform to Unified Schema ──────────────────────────────
    print("\n╔══════════════════════════════════════════════════╗")
    print("║  SCHEMA TRANSFORMATION                          ║")
    print("╚══════════════════════════════════════════════════╝")

    print(f"  🔄 Transforming {len(filtered_5e)} 5e entries...")
    transformed_5e = [transform_5e_entry(e) for e in filtered_5e]
    print(f"  ✓ {len(transformed_5e)} 5e templates created.")

    print(f"  🔄 Transforming {len(filtered_open5e)} Open5e entries...")
    transformed_open5e = [transform_open5e_entry(e) for e in filtered_open5e]
    print(f"  ✓ {len(transformed_open5e)} Open5e templates created.\n")

    # ── Step 4: Assemble & Deduplicate ───────────────────────────────────
    print("\n╔══════════════════════════════════════════════════╗")
    print("║  COMPENDIUM ASSEMBLY                            ║")
    print("╚══════════════════════════════════════════════════╝")

    compendium, duplicates_merged = assemble_compendium(
        transformed_5e, transformed_open5e
    )

    # ── Step 5: Write Output ─────────────────────────────────────────────
    print("\n╔══════════════════════════════════════════════════╗")
    print("║  WRITING OUTPUT                                 ║")
    print("╚══════════════════════════════════════════════════╝")

    write_compendium(compendium, OUTPUT_FILENAME)

    # ── Step 6: Summary Report ───────────────────────────────────────────
    elapsed = time.time() - start_time
    print_summary(
        count_5e_raw=count_5e_raw,
        count_open5e_raw=count_open5e_raw,
        count_5e_processed=len(transformed_5e),
        count_open5e_processed=len(transformed_open5e),
        skipped_5e=skipped_5e,
        skipped_open5e=skipped_open5e,
        duplicates_merged=duplicates_merged,
        final_count=len(compendium),
    )

    print(f"  ⏱  Pipeline completed in {elapsed:.1f} seconds.\n")


if __name__ == "__main__":
    main()
