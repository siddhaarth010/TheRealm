import os
import re

EMOJI_MAP = {
    '👑': 'Crown',
    '⚔️': 'Sword',
    '🛡️': 'Shield',
    '⭐': 'Star',
    '🎲': 'Dices',
    '🧑‍': 'User',
    '🧑': 'User',
    '⚙️': 'Settings',
    '💬': 'MessageSquare',
    '✏️': 'Pencil',
    '🗺️': 'Map',
    '🚪': 'DoorOpen',
    '🔍': 'Search',
    '✨': 'Sparkles',
    '📜': 'ScrollText',
    '🧙': 'Wand2',
    '🔮': 'CrystalBall', # Lucide doesn't have CrystalBall, maybe Orbit or Sparkles. Let's use Sparkles.
    '❌': 'X',
    '✅': 'Check',
    '⚠️': 'AlertTriangle',
    '🔥': 'Flame',
    '🩸': 'Droplet',
    '💀': 'Skull',
    '👀': 'Eye',
    '📚': 'Book',
    '🎭': 'Theater',
    '❤️': 'Heart',
    '💔': 'HeartOff',
    '🏹': 'Target',
    '💥': 'Zap',
    '🦇': 'Bird',
    '🐍': 'Worm',
    '🐉': 'Dragon', # Doesn't exist, use Ghost or Flame
    '🪙': 'Coins',
    '🎒': 'Backpack',
    '🧪': 'FlaskConical',
    '🔑': 'Key',
    '🔒': 'Lock',
    '🔓': 'Unlock',
    '🔔': 'Bell',
    '📣': 'Speaker',
    '🛠️': 'PenTool',
    '⚔': 'Sword',
    '🛡': 'Shield',
    '▶️': 'Play',
    '📅': 'Calendar',
    '📝': 'FileText',
    '🏆': 'Trophy',
    '🤝': 'Handshake',
    '➕': 'Plus',
    '➖': 'Minus',
    '✖️': 'X',
    '➗': 'Divide',
    '❗': 'AlertCircle',
    '❓': 'HelpCircle',
    'ℹ️': 'Info',
    '✅': 'CheckCircle',
    '👍': 'ThumbsUp',
    '👎': 'ThumbsDown',
    '🧭': 'Compass',
    '🏰': 'Castle',
    '🌲': 'TreePine',
    '🔥': 'Flame',
    '💧': 'Droplet',
    '💨': 'Wind',
    '🏔️': 'Mountain',
    '🌊': 'Waves',
    '☀️': 'Sun',
    '🌙': 'Moon',
    '⛅': 'Cloud',
    '🌩️': 'CloudLightning',
    '❄️': 'Snowflake',
    '⭐': 'Star',
    '🌟': 'Star',
    '💫': 'Stars',
    '🍎': 'Apple',
    '🥩': 'Beef',
    '🍺': 'Beer',
    '☕': 'Coffee',
    '🍷': 'Wine',
    '🏕️': 'Tent',
    '🏠': 'Home',
    '🏙️': 'City',
    '🚢': 'Ship',
    '🚗': 'Car',
    '🚀': 'Rocket',
    '💡': 'Lightbulb',
    '🔦': 'Flashlight',
    '🕯️': 'Flame',
    '🗑️': 'Trash',
    '📦': 'Package',
    '📫': 'Mail',
    '📭': 'MailOpen',
    '📱': 'Smartphone',
    '💻': 'Laptop',
    '🖥️': 'Monitor',
    '📺': 'Tv',
    '📷': 'Camera',
    '🎥': 'Video',
    '🎧': 'Headphones',
    '🎤': 'Mic',
    '🎵': 'Music',
    '🎶': 'Music',
    '🎹': 'Piano',
    '🎸': 'Guitar',
    '🎺': 'Speaker',
    '🎻': 'Speaker',
    '🥁': 'Speaker',
}

# Catch-all for generic emojis
GENERIC_ICON = 'Circle'

def replace_emojis_in_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find all emojis in the content
    emoji_pattern = re.compile('[\U00010000-\U0010ffff]|[\u2600-\u27BF]')
    found_emojis = set(emoji_pattern.findall(content))

    if not found_emojis:
        return False

    used_icons = set()
    new_content = content

    for emoji in found_emojis:
        # Match to our map, or use generic
        icon = EMOJI_MAP.get(emoji, GENERIC_ICON)
        # some compound emojis like 🧑‍ might be partially matched
        
        # Replace emoji with component
        # We need to be careful. If it's inside quotes, JSX syntax changes.
        # e.g., placeholder="Speak... 💬" -> placeholder="Speak... " + <MessageSquare />
        # This is very hard to do perfectly with regex for strings vs JSX text.
        # Let's do a simple replacement to `<Icon size={16} className="inline-block" />`
        # However, inside a string literal like "👑 DM", it breaks.
        # For simplicity, if it's inside quotes, we might just strip it.
        pass

# Wait, rewriting TSX ast to inject components where strings used to be is EXTREMELY error prone.
# "👑 DM" -> "{<Crown size={16} />} DM" in JSX.
# In a string literal: `placeholder="Search 🔍"` -> we can't just inject a component.
# A safer approach is to do it manually via multi_replace_file_content for the 20 files, 
# ensuring we handle the context correctly (JSX vs String).
