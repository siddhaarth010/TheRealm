import json

with open("app_player_options_compendium.json", "r", encoding="utf-8") as f:
    data = json.load(f)

classes_to_check = ["Fighter", "Wizard", "Warlock"]
print(f"Total Classes parsed: {len(data['classes'])}")

for cls in data["classes"]:
    if cls["name"] in classes_to_check:
        print(f"\n--- {cls['name']} ({cls['caster_type']} Caster) ---")
        features = [f for f in data["class_features"] if f["class_id"] == cls["id"]]
        
        for level in [1, 5, 11, 20]:
            lvl_feats = [f["name"] for f in features if f["level"] == level]
            print(f"  Level {level}: {', '.join(lvl_feats) if lvl_feats else 'None'}")
