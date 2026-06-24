import json

def verify():
    with open("app_base_compendium.json", "r", encoding="utf-8") as f:
        monsters = json.load(f)
        
    print("--- Stage 3, 4, 5 Verification ---")
    
    # Find a monster with tooltips in its actions
    for m in monsters:
        for a in m.get("actions_and_abilities", []):
            text = a.get("rules_text", "")
            if "[[" in text:
                print(f"Monster: {m['core_identity']['name']}")
                print(f"Action: {a['name']}")
                print(f"Tags: {a.get('filter_tags', [])}")
                print(f"Icon: {a.get('ui_icon', '')}")
                print(f"Text: {text}")
                print("-" * 40)
                return

if __name__ == "__main__":
    verify()
