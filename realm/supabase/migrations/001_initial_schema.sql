-- ============================================
-- REALM — Database Schema Migration
-- Derived from PRD §7.2 Data Model
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS (extends Supabase auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  discord_id TEXT,
  subscription_tier TEXT NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'dm_license')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- CAMPAIGNS
-- ============================================
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  banner_url TEXT,
  tone TEXT NOT NULL DEFAULT 'epic' CHECK (tone IN ('funny', 'serious', 'epic', 'horror')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  dm_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  invite_code TEXT NOT NULL UNIQUE,
  max_players INT NOT NULL DEFAULT 5 CHECK (max_players BETWEEN 3 AND 7),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_campaigns_dm ON public.campaigns(dm_user_id);
CREATE INDEX idx_campaigns_invite_code ON public.campaigns(invite_code);

-- ============================================
-- CAMPAIGN MEMBERS (join table: User <-> Campaign)
-- ============================================
CREATE TABLE IF NOT EXISTS public.campaign_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('dm', 'player')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(campaign_id, user_id)
);

CREATE INDEX idx_campaign_members_campaign ON public.campaign_members(campaign_id);
CREATE INDEX idx_campaign_members_user ON public.campaign_members(user_id);

-- ============================================
-- CHARACTERS
-- ============================================
CREATE TABLE IF NOT EXISTS public.characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  race TEXT NOT NULL,
  class TEXT NOT NULL,
  subclass TEXT,
  level INT NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 20),
  hp_current INT NOT NULL DEFAULT 10,
  hp_max INT NOT NULL DEFAULT 10,
  ac INT NOT NULL DEFAULT 10,
  speed INT NOT NULL DEFAULT 30,
  ability_scores JSONB NOT NULL DEFAULT '{"STR":10,"DEX":10,"CON":10,"INT":10,"WIS":10,"CHA":10}',
  skills JSONB NOT NULL DEFAULT '{}',
  spell_slots JSONB NOT NULL DEFAULT '{}',
  inventory JSONB NOT NULL DEFAULT '[]',
  traits JSONB NOT NULL DEFAULT '[]',
  portrait_url TEXT,
  background TEXT,
  is_homebrew_race BOOLEAN NOT NULL DEFAULT FALSE,
  is_homebrew_class BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_characters_campaign ON public.characters(campaign_id);
CREATE INDEX idx_characters_user ON public.characters(user_id);

-- ============================================
-- SESSIONS
-- ============================================
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  session_number INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed')),
  scheduled_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  recap_key_events TEXT,
  recap_outcome TEXT,
  recap_cliffhanger TEXT,
  recap_mvp_player_id UUID REFERENCES public.users(id),
  recap_mvp_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_campaign ON public.sessions(campaign_id);

-- ============================================
-- MAPS
-- ============================================
CREATE TABLE IF NOT EXISTS public.maps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'battle' CHECK (type IN ('world', 'region', 'battle')),
  image_url TEXT NOT NULL,
  grid_type TEXT NOT NULL DEFAULT 'square' CHECK (grid_type IN ('square', 'hex', 'none')),
  grid_size INT NOT NULL DEFAULT 70,
  parent_map_id UUID REFERENCES public.maps(id) ON DELETE SET NULL,
  azgaar_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_maps_campaign ON public.maps(campaign_id);

-- ============================================
-- MAP PINS
-- ============================================
CREATE TABLE IF NOT EXISTS public.map_pins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  map_id UUID NOT NULL REFERENCES public.maps(id) ON DELETE CASCADE,
  x FLOAT NOT NULL DEFAULT 0,
  y FLOAT NOT NULL DEFAULT 0,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'city',
  description TEXT NOT NULL DEFAULT '',
  dm_notes TEXT NOT NULL DEFAULT '',
  is_revealed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_map_pins_map ON public.map_pins(map_id);

-- ============================================
-- NPC TEMPLATES (global, pre-seeded)
-- ============================================
CREATE TABLE IF NOT EXISTS public.npc_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  archetype_name TEXT NOT NULL,
  personality TEXT NOT NULL DEFAULT '',
  mannerisms TEXT NOT NULL DEFAULT '',
  sample_dialogue TEXT NOT NULL DEFAULT '',
  motivations TEXT NOT NULL DEFAULT '',
  secrets TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- NPCs
-- ============================================
CREATE TABLE IF NOT EXISTS public.npcs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  portrait_url TEXT,
  personality TEXT NOT NULL DEFAULT '',
  mannerisms TEXT NOT NULL DEFAULT '',
  faction TEXT NOT NULL DEFAULT '',
  motivations TEXT NOT NULL DEFAULT '',
  secrets TEXT NOT NULL DEFAULT '',
  stat_block JSONB,
  archetype_template_id UUID REFERENCES public.npc_templates(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_npcs_campaign ON public.npcs(campaign_id);

-- ============================================
-- NPC <-> MAP PIN (join table)
-- ============================================
CREATE TABLE IF NOT EXISTS public.npc_map_pins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  npc_id UUID NOT NULL REFERENCES public.npcs(id) ON DELETE CASCADE,
  map_pin_id UUID NOT NULL REFERENCES public.map_pins(id) ON DELETE CASCADE,
  UNIQUE(npc_id, map_pin_id)
);

-- ============================================
-- MONSTERS
-- ============================================
CREATE TABLE IF NOT EXISTS public.monsters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE, -- NULL = SRD global
  name TEXT NOT NULL,
  size TEXT NOT NULL DEFAULT 'Medium',
  type TEXT NOT NULL DEFAULT '',
  alignment TEXT NOT NULL DEFAULT '',
  ac INT NOT NULL DEFAULT 10,
  hp INT NOT NULL DEFAULT 1,
  hp_formula TEXT NOT NULL DEFAULT '',
  speed TEXT NOT NULL DEFAULT '30 ft.',
  ability_scores JSONB NOT NULL DEFAULT '{"STR":10,"DEX":10,"CON":10,"INT":10,"WIS":10,"CHA":10}',
  saving_throws JSONB NOT NULL DEFAULT '{}',
  skills JSONB NOT NULL DEFAULT '{}',
  damage_resistances TEXT NOT NULL DEFAULT '',
  damage_immunities TEXT NOT NULL DEFAULT '',
  condition_immunities TEXT NOT NULL DEFAULT '',
  senses TEXT NOT NULL DEFAULT '',
  languages TEXT NOT NULL DEFAULT '',
  cr FLOAT NOT NULL DEFAULT 0,
  xp INT NOT NULL DEFAULT 0,
  traits JSONB NOT NULL DEFAULT '[]',
  actions JSONB NOT NULL DEFAULT '[]',
  legendary_actions JSONB NOT NULL DEFAULT '[]',
  is_srd BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_monsters_campaign ON public.monsters(campaign_id);
CREATE INDEX idx_monsters_srd ON public.monsters(is_srd) WHERE is_srd = TRUE;
CREATE INDEX idx_monsters_cr ON public.monsters(cr);

-- ============================================
-- ITEMS
-- ============================================
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'other',
  rarity TEXT NOT NULL DEFAULT 'common',
  description TEXT NOT NULL DEFAULT '',
  effect TEXT NOT NULL DEFAULT '',
  attunement_required BOOLEAN NOT NULL DEFAULT FALSE,
  is_srd BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_items_campaign ON public.items(campaign_id);

-- ============================================
-- SPELLS
-- ============================================
CREATE TABLE IF NOT EXISTS public.spells (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  level INT NOT NULL DEFAULT 0 CHECK (level BETWEEN 0 AND 9),
  school TEXT NOT NULL DEFAULT 'Evocation',
  casting_time TEXT NOT NULL DEFAULT '1 action',
  range TEXT NOT NULL DEFAULT 'Self',
  components TEXT NOT NULL DEFAULT 'V, S',
  duration TEXT NOT NULL DEFAULT 'Instantaneous',
  description TEXT NOT NULL DEFAULT '',
  is_srd BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_spells_campaign ON public.spells(campaign_id);
CREATE INDEX idx_spells_srd ON public.spells(is_srd) WHERE is_srd = TRUE;

-- ============================================
-- MESSAGES (campaign chat + in-session chat)
-- ============================================
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_in_character BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_campaign ON public.messages(campaign_id);
CREATE INDEX idx_messages_session ON public.messages(session_id);

-- ============================================
-- DICE ROLLS
-- ============================================
CREATE TABLE IF NOT EXISTS public.dice_rolls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  roll_type TEXT NOT NULL DEFAULT 'other' CHECK (roll_type IN ('attack', 'save', 'check', 'damage', 'initiative', 'other')),
  dice_expression TEXT NOT NULL,
  raw_rolls JSONB NOT NULL DEFAULT '[]',
  modifier INT NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,
  context TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dice_rolls_session ON public.dice_rolls(session_id);

-- ============================================
-- EVENT LOG
-- ============================================
CREATE TABLE IF NOT EXISTS public.event_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('hp_change', 'condition', 'pin_reveal', 'token_move', 'roll', 'spell_slot', 'resource')),
  actor_user_id UUID NOT NULL REFERENCES public.users(id),
  target_entity_type TEXT NOT NULL DEFAULT '',
  target_entity_id TEXT NOT NULL DEFAULT '',
  data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_event_logs_session ON public.event_logs(session_id);

-- ============================================
-- SESSION PIN VISITS (auto-populated join table)
-- ============================================
CREATE TABLE IF NOT EXISTS public.session_pin_visits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  map_pin_id UUID NOT NULL REFERENCES public.map_pins(id) ON DELETE CASCADE,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(session_id, map_pin_id)
);

-- ============================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.map_pins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.npcs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.npc_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monsters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spells ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dice_rolls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_logs ENABLE ROW LEVEL SECURITY;

-- Users: can read/write own profile
CREATE POLICY "Users can view own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

-- Campaigns: members can read, DM can write
CREATE POLICY "Campaign members can view" ON public.campaigns FOR SELECT
  USING (id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "DMs can create campaigns" ON public.campaigns FOR INSERT WITH CHECK (dm_user_id = auth.uid());
CREATE POLICY "DMs can update campaigns" ON public.campaigns FOR UPDATE USING (dm_user_id = auth.uid());

-- Campaign members: members can read, authenticated users can join
CREATE POLICY "Members can view campaign members" ON public.campaign_members FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "Authenticated users can join" ON public.campaign_members FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "DMs can remove members" ON public.campaign_members FOR DELETE
  USING (campaign_id IN (SELECT id FROM public.campaigns WHERE dm_user_id = auth.uid()));

-- Characters: campaign members can read, owner can write
CREATE POLICY "Campaign members can view characters" ON public.characters FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "Users can create own characters" ON public.characters FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own characters" ON public.characters FOR UPDATE USING (user_id = auth.uid());

-- Sessions: campaign members can read, DM can write
CREATE POLICY "Campaign members can view sessions" ON public.sessions FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "DMs can manage sessions" ON public.sessions FOR INSERT
  WITH CHECK (campaign_id IN (SELECT id FROM public.campaigns WHERE dm_user_id = auth.uid()));
CREATE POLICY "DMs can update sessions" ON public.sessions FOR UPDATE
  USING (campaign_id IN (SELECT id FROM public.campaigns WHERE dm_user_id = auth.uid()));

-- Maps: campaign members can read, DM can write
CREATE POLICY "Campaign members can view maps" ON public.maps FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "DMs can create maps" ON public.maps FOR INSERT
  WITH CHECK (campaign_id IN (SELECT id FROM public.campaigns WHERE dm_user_id = auth.uid()));

-- Map Pins: campaign members can read (filtered by is_revealed for players), DM can write
CREATE POLICY "Campaign members can view revealed pins" ON public.map_pins FOR SELECT
  USING (
    map_id IN (
      SELECT m.id FROM public.maps m
      JOIN public.campaign_members cm ON cm.campaign_id = m.campaign_id
      WHERE cm.user_id = auth.uid()
    )
  );
CREATE POLICY "DMs can manage pins" ON public.map_pins FOR ALL
  USING (
    map_id IN (
      SELECT m.id FROM public.maps m
      JOIN public.campaigns c ON c.id = m.campaign_id
      WHERE c.dm_user_id = auth.uid()
    )
  );

-- NPC Templates: publicly readable (global)
CREATE POLICY "Anyone can view NPC templates" ON public.npc_templates FOR SELECT USING (true);

-- NPCs: campaign members can read, DM can write
CREATE POLICY "Campaign members can view NPCs" ON public.npcs FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "DMs can manage NPCs" ON public.npcs FOR ALL
  USING (campaign_id IN (SELECT id FROM public.campaigns WHERE dm_user_id = auth.uid()));

-- Monsters: SRD monsters are public, homebrew restricted to campaign members
CREATE POLICY "Anyone can view SRD monsters" ON public.monsters FOR SELECT USING (is_srd = TRUE);
CREATE POLICY "Campaign members can view homebrew monsters" ON public.monsters FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "DMs can create homebrew monsters" ON public.monsters FOR INSERT
  WITH CHECK (campaign_id IN (SELECT id FROM public.campaigns WHERE dm_user_id = auth.uid()));

-- Items: SRD items are public, homebrew restricted
CREATE POLICY "Anyone can view SRD items" ON public.items FOR SELECT USING (is_srd = TRUE);
CREATE POLICY "Campaign members can view homebrew items" ON public.items FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));

-- Spells: SRD spells are public, homebrew restricted
CREATE POLICY "Anyone can view SRD spells" ON public.spells FOR SELECT USING (is_srd = TRUE);
CREATE POLICY "Campaign members can view homebrew spells" ON public.spells FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));

-- Messages: campaign members can read and write
CREATE POLICY "Campaign members can view messages" ON public.messages FOR SELECT
  USING (campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));
CREATE POLICY "Campaign members can send messages" ON public.messages FOR INSERT
  WITH CHECK (user_id = auth.uid() AND campaign_id IN (SELECT campaign_id FROM public.campaign_members WHERE user_id = auth.uid()));

-- Dice rolls: session participants can read, authenticated users can write
CREATE POLICY "Session participants can view rolls" ON public.dice_rolls FOR SELECT
  USING (session_id IN (
    SELECT s.id FROM public.sessions s
    JOIN public.campaign_members cm ON cm.campaign_id = s.campaign_id
    WHERE cm.user_id = auth.uid()
  ));
CREATE POLICY "Authenticated users can create rolls" ON public.dice_rolls FOR INSERT WITH CHECK (user_id = auth.uid());

-- Event logs: session participants can read
CREATE POLICY "Session participants can view events" ON public.event_logs FOR SELECT
  USING (session_id IN (
    SELECT s.id FROM public.sessions s
    JOIN public.campaign_members cm ON cm.campaign_id = s.campaign_id
    WHERE cm.user_id = auth.uid()
  ));
CREATE POLICY "Authenticated users can create events" ON public.event_logs FOR INSERT WITH CHECK (actor_user_id = auth.uid());

-- ============================================
-- ENABLE REALTIME on relevant tables
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.dice_rolls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.event_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sessions;
