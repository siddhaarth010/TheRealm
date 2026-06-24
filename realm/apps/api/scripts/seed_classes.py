import urllib.request
import json
import os
import time

API_BASE = "https://www.dnd5eapi.co"

def fetch_json(url):
    req = urllib.request.Request(API_BASE + url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        response = urllib.request.urlopen(req)
        return json.loads(response.read().decode())
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return None

def main():
    print("Fetching core classes...")
    classes_res = fetch_json("/api/classes")
    if not classes_res:
        return

    all_classes_data = {}

    for c in classes_res['results']:
        class_index = c['index']
        print(f"\nProcessing {class_index}...")
        
        # Fetch level progression
        levels_res = fetch_json(f"/api/classes/{class_index}/levels")
        if not levels_res:
            continue

        progression = {}
        for level_data in levels_res:
            lvl = str(level_data['level'])
            
            # For each feature unlocked at this level, fetch its description
            features_enriched = []
            for feat in level_data.get('features', []):
                feat_url = feat['url']
                feat_data = fetch_json(feat_url)
                if feat_data:
                    # Clean the desc array into a single string
                    desc = "\n\n".join(feat_data.get('desc', []))
                    features_enriched.append({
                        "name": feat_data['name'],
                        "desc": desc
                    })
                time.sleep(0.1) # Be nice to the API

            # Build the node for this level
            node = {
                "prof_bonus": level_data.get("prof_bonus", 2),
                "features": features_enriched,
                "class_specific": level_data.get("class_specific", {})
            }

            if "spellcasting" in level_data:
                node["spellcasting"] = level_data["spellcasting"]

            progression[lvl] = node

        all_classes_data[class_index] = progression
        time.sleep(0.5)

    # Save outputs
    print("\nSaving output files...")
    
    # Save to shared package
    shared_out = os.path.join(os.path.dirname(__file__), '../../../packages/shared/src/data/srd')
    os.makedirs(shared_out, exist_ok=True)
    with open(os.path.join(shared_out, 'classes.json'), 'w', encoding='utf-8') as f:
        json.dump(all_classes_data, f, indent=2)
        
    # Save to web app
    web_out = os.path.join(os.path.dirname(__file__), '../../web/src/data/srd')
    os.makedirs(web_out, exist_ok=True)
    with open(os.path.join(web_out, 'classes.json'), 'w', encoding='utf-8') as f:
        json.dump(all_classes_data, f, indent=2)

    print("Success! classes.json generated.")

if __name__ == "__main__":
    main()
