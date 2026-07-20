// =============================================
// REALM — Shared Types & Constants
// Derived from PRD §7.2 Data Model
// =============================================

// ---- Enums ----

export type CampaignTone = 'funny' | 'serious' | 'epic' | 'horror';
export type CampaignStatus = 'active' | 'archived';
export type CampaignRole = 'dm' | 'player';
export type SessionStatus = 'scheduled' | 'active' | 'completed';
export type MapType = 'world' | 'region' | 'battle';
export type PinCategory = 'city' | 'capital' | 'dungeon' | 'forest' | 'tavern' | 'temple' | 'ruins' | 'quest' | 'encounter' | 'custom';
export type GridType = 'square' | 'hex' | 'none';
export type SubscriptionTier = 'free' | 'dm_license';
export type RollType = 'attack' | 'save' | 'check' | 'damage' | 'initiative' | 'other';
export type EventType = 'hp_change' | 'condition' | 'pin_reveal' | 'token_move' | 'roll' | 'spell_slot' | 'resource';
export type ItemType = 'weapon' | 'armor' | 'potion' | 'wondrous' | 'scroll' | 'ring' | 'wand' | 'staff' | 'other';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'very_rare' | 'legendary' | 'artifact';
export type CreatureSize = 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan';
export type SpellSchool = 'Abjuration' | 'Conjuration' | 'Divination' | 'Enchantment' | 'Evocation' | 'Illusion' | 'Necromancy' | 'Transmutation';
export type TokenSize = '1x1' | '2x2' | '3x3' | '4x4';

// ---- Core Data Types ----

export interface User {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  discord_id: string | null;
  subscription_tier: SubscriptionTier;
  created_at: string;
}

export interface Campaign {
  id: string;
  name: string;
  banner_url: string | null;
  tone: CampaignTone;
  status: CampaignStatus;
  dm_user_id: string;
  invite_code: string;
  max_players: number;
  created_at: string;
}

export interface CampaignMember {
  id: string;
  campaign_id: string;
  user_id: string;
  role: CampaignRole;
  joined_at: string;
}

export interface AbilityScores {
  STR: number;
  DEX: number;
  CON: number;
  INT: number;
  WIS: number;
  CHA: number;
}

export interface Character {
  id: string;
  campaign_id: string;
  user_id: string;
  name: string;
  race: string;
  class: string;
  subclass: string | null;
  level: number;
  pending_level_up_to?: number | null;
  hp_current: number;
  hp_max: number;
  ac: number;
  speed: number;
  ability_scores: AbilityScores;
  skills: Record<string, boolean>; // skill name -> proficient
  spell_slots: Record<string, { max: number; used: number }>; // level -> usage
  inventory: InventoryItem[];
  traits: string[];
  portrait_url: string | null;
  background: string | null;
  is_homebrew_race: boolean;
  is_homebrew_class: boolean;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  weight: number;
  description?: string;
  flavor_text?: string;
  mechanics_text: string;
  equipped: boolean;
}

export interface Session {
  id: string;
  campaign_id: string;
  session_number: number;
  status: SessionStatus;
  scheduled_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  recap_key_events: string | null;
  recap_outcome: string | null;
  recap_cliffhanger: string | null;
  recap_mvp_player_id: string | null;
  recap_mvp_description: string | null;
}

export interface SessionRecap {
  id: string;
  campaign_id: string;
  session_number: number;
  date: string;
  key_events: string[];
  outcome: string;
  cliffhanger: string;
  mvp_moment: string;
  notable_rolls: string[]; // Descriptions of notable rolls
  locations_visited: string[];
}


export interface GameMap {
  id: string;
  campaign_id: string;
  name: string;
  type: MapType;
  image_url: string;
  grid_type: GridType;
  grid_size: number;
  parent_map_id: string | null;
  azgaar_data: Record<string, unknown> | null;
  created_at: string;
}

export interface MapPin {
  id: string;
  map_id: string;
  x: number;
  y: number;
  name: string;
  icon: string;
  category: PinCategory;
  description: string;
  lore: string;
  dm_notes: string;
  is_revealed: boolean;
  tags: string[];
  color: string;
  linked_npc_ids: string[];
  linked_npcs?: string[];
  session_history?: string[];
}

export interface NPC {
  id: string;
  campaign_id: string;
  name: string;
  portrait_url: string | null;
  personality: string;
  mannerisms: string;
  faction: string;
  motivations: string;
  secrets: string;
  stat_block: MonsterStatBlock | null;
  archetype_template_id: string | null;
}

export interface NPCTemplate {
  id: string;
  archetype_name: string;
  personality: string;
  mannerisms: string;
  sample_dialogue: string;
  motivations: string;
  secrets: string;
}

export interface MonsterAction {
  name: string;
  description?: string;
  flavor_text?: string;
  mechanics_text: string;
  attack_bonus?: number;
  damage_dice?: string;
  damage_type?: string;
}

export interface MonsterTrait {
  name: string;
  description?: string;
  flavor_text?: string;
  mechanics_text: string;
}

export interface MonsterStatBlock {
  name: string;
  size: CreatureSize;
  type: string;
  alignment: string;
  ac: number;
  hp: number;
  hp_formula: string;
  speed: string;
  ability_scores: AbilityScores;
  saving_throws: Partial<Record<keyof AbilityScores, number>>;
  skills: Record<string, number>;
  damage_resistances: string;
  damage_immunities: string;
  condition_immunities: string;
  senses: string;
  languages: string;
  cr: number;
  xp: number;
  traits: MonsterTrait[];
  actions: MonsterAction[];
  legendary_actions: MonsterAction[];
  is_srd: boolean;
}

export interface Monster extends MonsterStatBlock {
  id: string;
  campaign_id: string | null;
}

export interface Item {
  id: string;
  campaign_id: string | null;
  name: string;
  type: ItemType;
  rarity: Rarity;
  description?: string;
  flavor_text?: string;
  mechanics_text: string;
  effect: string;
  attunement_required: boolean;
  is_srd: boolean;
}

export interface Spell {
  id: string;
  campaign_id: string | null;
  name: string;
  level: number; // 0 = cantrip
  school: SpellSchool;
  casting_time: string;
  range: string;
  components: string;
  duration: string;
  description?: string;
  flavor_text?: string;
  mechanics_text: string;
  is_srd: boolean;
}

export interface Message {
  id: string;
  campaign_id: string;
  session_id: string | null;
  user_id: string;
  content: string;
  is_in_character: boolean;
  created_at: string;
}

export interface DiceRoll {
  id: string;
  session_id: string;
  user_id: string;
  character_id: string;
  roll_type: RollType;
  dice_expression: string;
  raw_rolls: number[];
  modifier: number;
  total: number;
  context: string;
  created_at: string;
}

export interface EventLog {
  id: string;
  session_id: string;
  event_type: EventType;
  actor_user_id: string;
  target_entity_type: string;
  target_entity_id: string;
  data: Record<string, unknown>;
  created_at: string;
}

// ---- CR Calculator Types ----

export interface CRCalculatorInput {
  ac: number;
  hp: number;
  num_resistances: number;
  num_immunities: number;
  attack_bonus: number;
  average_damage_per_round: number;
  save_dc: number;
  num_attacks_per_round: number;
}

export interface CRCalculatorOutput {
  estimated_cr: number;
  xp_value: number;
  defensive_cr: number;
  offensive_cr: number;
  notes: string[];
}

// ---- Live Session Types ----

// ---- Live Session Engine (VTT) Types ----

export type SceneType = 'world_map' | 'region_map' | 'battle_map';
export type DurationType = 'rounds' | 'until_target_turn_start' | 'until_target_turn_end' | 'until_source_turn_start' | 'concentration' | 'permanent';

export interface Scene {
  id: string;
  campaign_id: string;
  name: string;
  type: SceneType;
  background_image_url: string | null;
  grid_type: GridType;
  grid_size_px: number;
  width_px: number;
  height_px: number;
  parent_scene_id: string | null;
  created_at: string;
}

export interface LiveToken {
  id: string;
  scene_id: string;
  session_id: string | null;
  campaign_id: string;
  x: number;
  y: number;
  rotation: number;
  size_category: CreatureSize;
  elevation: number;
  image_url: string | null;
  owner_user_id: string | null;
  linked_character_id: string | null;
  linked_monster_id: string | null;
  name: string;
  current_hp: number;
  max_hp: number;
  temp_hp: number;
  visible_to_players: boolean;
  locked: boolean;
  z_index: number;
  created_at: string;
}

export interface CombatEncounter {
  id: string;
  session_id: string;
  scene_id: string | null;
  status: 'active' | 'completed';
  current_round: number;
  current_turn_index: number;
  created_at: string;
}

export interface Combatant {
  id: string;
  encounter_id: string;
  token_id: string;
  initiative_roll: number | null;
  dexterity_modifier: number;
  turn_order_index: number | null;
  manual_tiebreak_order: number;
  created_at: string;
}

export interface ConditionInstance {
  id: string;
  combatant_id: string;
  condition_type: string;
  duration_type: DurationType;
  duration_value: number | null;
  source_combatant_id: string | null;
  applied_at_round: number;
  applied_at_turn_index: number;
  created_at: string;
}

export interface FogState {
  id: string;
  scene_id: string;
  grid_width: number;
  grid_height: number;
  revealed_cells: string[];
  updated_at: string;
}

// Legacy types — kept for World Map / future Tier 1 battle map
export interface Token {
  id: string;
  entity_id: string; // Character ID or Monster ID
  entity_type: 'character' | 'monster';
  name: string;
  hp_current: number;
  hp_max: number;
  conditions: Condition[];
  x: number;
  y: number;
  size: TokenSize;
  portrait_url: string | null;
  is_hidden: boolean;
}

export interface InitiativeEntry {
  entity_id: string;
  name: string;
  roll: number;
  is_active: boolean;
  portrait_url: string | null;
}

export interface FogRectangle {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

// ---- Tier 0: Theater of the Mind ----

export interface CombatParticipant {
  id: string;
  session_id: string;
  name: string;
  character_id: string | null;   // null for NPC/monster
  initiative_roll: number | null;
  hp_current: number;
  hp_max: number;
  conditions: Condition[];
  turn_order: number;
  portrait_emoji: string;
  entity_type: 'character' | 'monster';
  dex_modifier: number;          // used for initiative auto-roll
  death_saves?: { successes: number; failures: number };
  x?: number;
  y?: number;
}

export type SessionEventType =
  | 'dice_roll'
  | 'hp_change'
  | 'condition_change'
  | 'initiative'
  | 'turn_advance'
  | 'participant_added'
  | 'participant_removed'
  | 'session_start'
  | 'session_end'
  | 'chat'
  | 'death_save';

export interface SessionEvent {
  id: string;
  session_id: string;
  timestamp: string;
  type: SessionEventType;
  actor_name: string;
  description: string;
}

export interface LiveSessionState {
  campaign_id: string;
  session_id: string;
  status: 'active' | 'completed';
  participants: CombatParticipant[];
  active_participant_id: string | null;
  round_number: number;
  started_at: string;
  dm_notes: string;
  battle_map?: {
    image_url: string;
    is_revealed: boolean;
    revealed_zones?: { x: number, y: number, r: number }[];
  };
}

// ---- World Map Types ----

export interface WorldMapState {
  campaign_id: string;
  map_image_url: string | null;
  svg_data: string | null; // Raw SVG content for non-image maps
  bounds_x: number; // width of the map coordinate system
  bounds_y: number; // height of the map coordinate system
  pins: MapPin[];
  geoJsonData?: any; // For rendering Watabou/GeoJSON map polygons
}

// ---- Session Zero Types ----

export interface SessionZeroConfig {
  tone_votes: Record<string, CampaignTone>; // userId -> vote
  safety_topics: SafetyTopic[];
  schedule_options: ScheduleOption[];
  house_rules: string;
  is_finalized: boolean;
}

export interface SafetyTopic {
  topic: string;
  description: string;
  votes: Record<string, boolean>; // userId -> comfortable (true) or not (false)
}

export interface ScheduleOption {
  id: string;
  datetime: string;
  votes: string[]; // userIds
  is_confirmed: boolean;
}

// ---- Realtime Event Types ----

export type RealtimeEventType =
  | 'token_move'
  | 'token_drop'
  | 'hp_change'
  | 'condition_change'
  | 'dice_roll'
  | 'initiative_update'
  | 'turn_advance'
  | 'ping'
  | 'fog_reveal'
  | 'fog_brush'
  | 'chat_message'
  | 'pin_reveal';

export interface RealtimeEvent {
  type: RealtimeEventType;
  session_id: string;
  user_id: string;
  payload: Record<string, unknown>;
  timestamp: string;
}

// ---- SRD Constants ----

export const SRD_CONDITIONS = [
  'Blinded', 'Charmed', 'Deafened', 'Exhaustion', 'Frightened',
  'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified',
  'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious', 'Dead'
] as const;

export type Condition = typeof SRD_CONDITIONS[number];

export const COMBAT_ACTIONS = [
  'Attack', 'Cast a Spell', 'Dash', 'Disengage', 'Dodge',
  'Help', 'Hide', 'Ready', 'Use an Object'
] as const;

export const SRD_CLASSES = [
  'Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk',
  'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard'
] as const;

export const SRD_RACES = [
  'Dragonborn', 'Dwarf', 'Elf', 'Gnome', 'Half-Elf',
  'Half-Orc', 'Halfling', 'Human', 'Tiefling'
] as const;

export const ABILITY_NAMES = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'] as const;

export const SKILLS = {
  Acrobatics: 'DEX',
  'Animal Handling': 'WIS',
  Arcana: 'INT',
  Athletics: 'STR',
  Deception: 'CHA',
  History: 'INT',
  Insight: 'WIS',
  Intimidation: 'CHA',
  Investigation: 'INT',
  Medicine: 'WIS',
  Nature: 'INT',
  Perception: 'WIS',
  Performance: 'CHA',
  Persuasion: 'CHA',
  Religion: 'INT',
  'Sleight of Hand': 'DEX',
  Stealth: 'DEX',
  Survival: 'WIS',
} as const;

export const DICE_TYPES = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'] as const;

export type DieType = typeof DICE_TYPES[number];

// ---- CR Lookup Tables (SRD DMG pp. 274-279) ----

export interface CRTableRow {
  cr: number;
  cr_label: string;
  proficiency_bonus: number;
  ac: number;
  hp_min: number;
  hp_max: number;
  attack_bonus: number;
  damage_min: number;
  damage_max: number;
  save_dc: number;
  xp: number;
}

export const CR_TABLE: CRTableRow[] = [
  { cr: 0,    cr_label: '0',    proficiency_bonus: 2, ac: 13, hp_min: 1,   hp_max: 6,   attack_bonus: 3, damage_min: 0,  damage_max: 1,  save_dc: 13, xp: 10 },
  { cr: 0.125,cr_label: '1/8',  proficiency_bonus: 2, ac: 13, hp_min: 7,   hp_max: 35,  attack_bonus: 3, damage_min: 2,  damage_max: 3,  save_dc: 13, xp: 25 },
  { cr: 0.25, cr_label: '1/4',  proficiency_bonus: 2, ac: 13, hp_min: 36,  hp_max: 49,  attack_bonus: 3, damage_min: 4,  damage_max: 5,  save_dc: 13, xp: 50 },
  { cr: 0.5,  cr_label: '1/2',  proficiency_bonus: 2, ac: 13, hp_min: 50,  hp_max: 70,  attack_bonus: 3, damage_min: 6,  damage_max: 8,  save_dc: 13, xp: 100 },
  { cr: 1,    cr_label: '1',    proficiency_bonus: 2, ac: 13, hp_min: 71,  hp_max: 85,  attack_bonus: 3, damage_min: 9,  damage_max: 14, save_dc: 13, xp: 200 },
  { cr: 2,    cr_label: '2',    proficiency_bonus: 2, ac: 13, hp_min: 86,  hp_max: 100, attack_bonus: 3, damage_min: 15, damage_max: 20, save_dc: 13, xp: 450 },
  { cr: 3,    cr_label: '3',    proficiency_bonus: 2, ac: 13, hp_min: 101, hp_max: 115, attack_bonus: 4, damage_min: 21, damage_max: 26, save_dc: 13, xp: 700 },
  { cr: 4,    cr_label: '4',    proficiency_bonus: 2, ac: 14, hp_min: 116, hp_max: 130, attack_bonus: 5, damage_min: 27, damage_max: 32, save_dc: 14, xp: 1100 },
  { cr: 5,    cr_label: '5',    proficiency_bonus: 3, ac: 15, hp_min: 131, hp_max: 145, attack_bonus: 6, damage_min: 33, damage_max: 38, save_dc: 15, xp: 1800 },
  { cr: 6,    cr_label: '6',    proficiency_bonus: 3, ac: 15, hp_min: 146, hp_max: 160, attack_bonus: 6, damage_min: 39, damage_max: 44, save_dc: 15, xp: 2300 },
  { cr: 7,    cr_label: '7',    proficiency_bonus: 3, ac: 15, hp_min: 161, hp_max: 175, attack_bonus: 6, damage_min: 45, damage_max: 50, save_dc: 15, xp: 2900 },
  { cr: 8,    cr_label: '8',    proficiency_bonus: 3, ac: 16, hp_min: 176, hp_max: 190, attack_bonus: 7, damage_min: 51, damage_max: 56, save_dc: 16, xp: 3900 },
  { cr: 9,    cr_label: '9',    proficiency_bonus: 4, ac: 16, hp_min: 191, hp_max: 205, attack_bonus: 7, damage_min: 57, damage_max: 62, save_dc: 16, xp: 5000 },
  { cr: 10,   cr_label: '10',   proficiency_bonus: 4, ac: 17, hp_min: 206, hp_max: 220, attack_bonus: 7, damage_min: 63, damage_max: 68, save_dc: 16, xp: 5900 },
  { cr: 11,   cr_label: '11',   proficiency_bonus: 4, ac: 17, hp_min: 221, hp_max: 235, attack_bonus: 8, damage_min: 69, damage_max: 74, save_dc: 17, xp: 7200 },
  { cr: 12,   cr_label: '12',   proficiency_bonus: 4, ac: 17, hp_min: 236, hp_max: 250, attack_bonus: 8, damage_min: 75, damage_max: 80, save_dc: 17, xp: 8400 },
  { cr: 13,   cr_label: '13',   proficiency_bonus: 5, ac: 18, hp_min: 251, hp_max: 265, attack_bonus: 8, damage_min: 81, damage_max: 86, save_dc: 18, xp: 10000 },
  { cr: 14,   cr_label: '14',   proficiency_bonus: 5, ac: 18, hp_min: 266, hp_max: 280, attack_bonus: 8, damage_min: 87, damage_max: 92, save_dc: 18, xp: 11500 },
  { cr: 15,   cr_label: '15',   proficiency_bonus: 5, ac: 18, hp_min: 281, hp_max: 295, attack_bonus: 8, damage_min: 93, damage_max: 98, save_dc: 18, xp: 13000 },
  { cr: 16,   cr_label: '16',   proficiency_bonus: 5, ac: 18, hp_min: 296, hp_max: 310, attack_bonus: 9, damage_min: 99, damage_max: 104, save_dc: 18, xp: 15000 },
  { cr: 17,   cr_label: '17',   proficiency_bonus: 6, ac: 19, hp_min: 311, hp_max: 325, attack_bonus: 10, damage_min: 105, damage_max: 110, save_dc: 19, xp: 18000 },
  { cr: 18,   cr_label: '18',   proficiency_bonus: 6, ac: 19, hp_min: 326, hp_max: 340, attack_bonus: 10, damage_min: 111, damage_max: 116, save_dc: 19, xp: 20000 },
  { cr: 19,   cr_label: '19',   proficiency_bonus: 6, ac: 19, hp_min: 341, hp_max: 355, attack_bonus: 10, damage_min: 117, damage_max: 122, save_dc: 19, xp: 22000 },
  { cr: 20,   cr_label: '20',   proficiency_bonus: 6, ac: 19, hp_min: 356, hp_max: 400, attack_bonus: 10, damage_min: 123, damage_max: 140, save_dc: 19, xp: 25000 },
  { cr: 21,   cr_label: '21',   proficiency_bonus: 7, ac: 19, hp_min: 401, hp_max: 445, attack_bonus: 11, damage_min: 141, damage_max: 158, save_dc: 20, xp: 33000 },
  { cr: 22,   cr_label: '22',   proficiency_bonus: 7, ac: 19, hp_min: 446, hp_max: 490, attack_bonus: 11, damage_min: 159, damage_max: 176, save_dc: 20, xp: 41000 },
  { cr: 23,   cr_label: '23',   proficiency_bonus: 7, ac: 19, hp_min: 491, hp_max: 535, attack_bonus: 11, damage_min: 177, damage_max: 194, save_dc: 20, xp: 50000 },
  { cr: 24,   cr_label: '24',   proficiency_bonus: 7, ac: 19, hp_min: 536, hp_max: 580, attack_bonus: 12, damage_min: 195, damage_max: 212, save_dc: 21, xp: 62000 },
  { cr: 25,   cr_label: '25',   proficiency_bonus: 8, ac: 19, hp_min: 581, hp_max: 625, attack_bonus: 12, damage_min: 213, damage_max: 230, save_dc: 21, xp: 75000 },
  { cr: 26,   cr_label: '26',   proficiency_bonus: 8, ac: 19, hp_min: 626, hp_max: 670, attack_bonus: 12, damage_min: 231, damage_max: 248, save_dc: 21, xp: 90000 },
  { cr: 27,   cr_label: '27',   proficiency_bonus: 8, ac: 19, hp_min: 671, hp_max: 715, attack_bonus: 13, damage_min: 249, damage_max: 266, save_dc: 22, xp: 105000 },
  { cr: 28,   cr_label: '28',   proficiency_bonus: 8, ac: 19, hp_min: 716, hp_max: 760, attack_bonus: 13, damage_min: 267, damage_max: 284, save_dc: 22, xp: 120000 },
  { cr: 29,   cr_label: '29',   proficiency_bonus: 9, ac: 19, hp_min: 761, hp_max: 805, attack_bonus: 13, damage_min: 285, damage_max: 302, save_dc: 22, xp: 135000 },
  { cr: 30,   cr_label: '30',   proficiency_bonus: 9, ac: 19, hp_min: 806, hp_max: 850, attack_bonus: 14, damage_min: 303, damage_max: 320, save_dc: 23, xp: 155000 },
];

// XP Thresholds per player level for encounter difficulty
export const XP_THRESHOLDS: Record<number, { easy: number; medium: number; hard: number; deadly: number }> = {
  1:  { easy: 25,    medium: 50,    hard: 75,    deadly: 100 },
  2:  { easy: 50,    medium: 100,   hard: 150,   deadly: 200 },
  3:  { easy: 75,    medium: 150,   hard: 225,   deadly: 400 },
  4:  { easy: 125,   medium: 250,   hard: 375,   deadly: 500 },
  5:  { easy: 250,   medium: 500,   hard: 750,   deadly: 1100 },
  6:  { easy: 300,   medium: 600,   hard: 900,   deadly: 1400 },
  7:  { easy: 350,   medium: 750,   hard: 1100,  deadly: 1700 },
  8:  { easy: 450,   medium: 900,   hard: 1400,  deadly: 2100 },
  9:  { easy: 550,   medium: 1100,  hard: 1600,  deadly: 2400 },
  10: { easy: 600,   medium: 1200,  hard: 1900,  deadly: 2800 },
  11: { easy: 800,   medium: 1600,  hard: 2400,  deadly: 3600 },
  12: { easy: 1000,  medium: 2000,  hard: 3000,  deadly: 4500 },
  13: { easy: 1100,  medium: 2200,  hard: 3400,  deadly: 5100 },
  14: { easy: 1250,  medium: 2500,  hard: 3800,  deadly: 5700 },
  15: { easy: 1400,  medium: 2800,  hard: 4300,  deadly: 6400 },
  16: { easy: 1600,  medium: 3200,  hard: 4800,  deadly: 7200 },
  17: { easy: 2000,  medium: 3900,  hard: 5900,  deadly: 8800 },
  18: { easy: 2100,  medium: 4200,  hard: 6300,  deadly: 9500 },
  19: { easy: 2400,  medium: 4900,  hard: 7300,  deadly: 10900 },
  20: { easy: 2800,  medium: 5700,  hard: 8500,  deadly: 12700 },
};

// Encounter multiplier based on number of monsters
export const ENCOUNTER_MULTIPLIERS: { min: number; max: number; multiplier: number }[] = [
  { min: 1,  max: 1,  multiplier: 1 },
  { min: 2,  max: 2,  multiplier: 1.5 },
  { min: 3,  max: 6,  multiplier: 2 },
  { min: 7,  max: 10, multiplier: 2.5 },
  { min: 11, max: 14, multiplier: 3 },
  { min: 15, max: 99, multiplier: 4 },
];

// ---- Homebrew Types ----

export interface HomebrewMonster {
  id: string;
  name: string;
  size: CreatureSize;
  type: string;
  alignment: string;
  ac: number;
  hp: number;
  speed: string;
  abilityScores: AbilityScores;
  cr: string;
  estimated_cr?: string;
  is_srd?: boolean;
  traits: { name: string; description?: string; flavor_text?: string; mechanics_text: string }[];
  actions: { name: string; description?: string; flavor_text?: string; mechanics_text: string; attackBonus?: number; damage?: string }[];
}

export interface HomebrewItem {
  id: string;
  name: string;
  type: ItemType;
  rarity: Rarity;
  flavor_text?: string;
  mechanics_text: string;
  requires_attunement: boolean;
  effect?: string;
  is_srd?: boolean;
}

export interface HomebrewSpell {
  id: string;
  name: string;
  level: number; // 0 for cantrip
  school: SpellSchool;
  casting_time: string;
  range: string;
  components?: string;
  duration?: string;
  description?: string;
  flavor_text?: string;
  mechanics_text: string;
  classes?: string[];
  is_srd?: boolean;
}

export interface HomebrewRegistry {
  campaign_id: string;
  monsters: HomebrewMonster[];
  items: HomebrewItem[];
  spells: HomebrewSpell[];
}

export * from './mapUtils';
export * from './crCalculator';
export * from './archetypes';
export * from './srd';
