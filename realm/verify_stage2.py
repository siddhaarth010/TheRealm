import json

def verify():
    print("--- Checking Stage 2 Class Features Tagging ---")
    with open("app_player_options_compendium.json", "r", encoding="utf-8") as f:
        data = json.load(f)
        
    feats = data.get("class_features", [])
    
    # Print 2 of each category just to visually verify
    categories = ["standard_action", "bonus_action", "reaction", "passive_trait"]
    
    for cat in categories:
        print(f"\n[{cat.upper()}]")
        found = [feat for feat in feats if feat.get("action_type") == cat][:2]
        for f in found:
            name = f.get("name")
            text = f.get("mechanics_text", "").split("\n")[0][:100] # First 100 chars
            print(f"  - {name}: {text}...")

if __name__ == "__main__":
    verify()
