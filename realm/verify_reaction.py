import json

with open("app_player_options_compendium.json", "r", encoding="utf-8") as f:
    data = json.load(f)

for f in data['class_features']:
    if 'Deflect Missiles' in f['name']:
        print(f"Deflect Missiles: {f['action_type']}")
        print(f"Text: {f['mechanics_text']}")
