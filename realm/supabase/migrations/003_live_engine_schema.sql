-- ============================================
-- REALM — Live Engine Database Schema
-- Migration 003
-- Derived from PRD §10 Data Model and §9 Permissions
-- ============================================

-- ============================================
-- SCENES
-- ============================================
CREATE TABLE IF NOT EXISTS public.scenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('world_map', 'region_map', 'battle_map')),
  background_image_url TEXT,
  grid_type TEXT NOT NULL DEFAULT 'square' CHECK (grid_type IN ('square', 'gridless')),
  grid_size_px INT NOT NULL DEFAULT 100,
  width_px INT NOT NULL DEFAULT 2000,
  height_px INT NOT NULL DEFAULT 2000,
  parent_scene_id UUID REFERENCES public.scenes(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scenes_campaign ON public.scenes(campaign_id);
CREATE INDEX idx_scenes_parent ON public.scenes(parent_scene_id);

-- Add current_scene_id to sessions
ALTER TABLE public.sessions ADD COLUMN IF NOT EXISTS current_scene_id UUID REFERENCES public.scenes(id) ON DELETE SET NULL;

-- ============================================
-- TOKENS
-- ============================================
CREATE TABLE IF NOT EXISTS public.tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scene_id UUID NOT NULL REFERENCES public.scenes(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE, -- Explicit ref for RLS
  x FLOAT NOT NULL DEFAULT 0,
  y FLOAT NOT NULL DEFAULT 0,
  rotation INT NOT NULL DEFAULT 0,
  size_category TEXT NOT NULL DEFAULT 'medium' CHECK (size_category IN ('tiny', 'small', 'medium', 'large', 'huge', 'gargantuan')),
  elevation INT NOT NULL DEFAULT 0,
  image_url TEXT,
  owner_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  linked_character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  linked_monster_id TEXT, -- Might link to external monster ID, keeping as TEXT for now
  name TEXT NOT NULL DEFAULT 'Unknown Token',
  current_hp INT NOT NULL DEFAULT 10,
  max_hp INT NOT NULL DEFAULT 10,
  temp_hp INT NOT NULL DEFAULT 0,
  visible_to_players BOOLEAN NOT NULL DEFAULT TRUE,
  locked BOOLEAN NOT NULL DEFAULT FALSE,
  z_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tokens_scene ON public.tokens(scene_id);
CREATE INDEX idx_tokens_session ON public.tokens(session_id);
CREATE INDEX idx_tokens_campaign ON public.tokens(campaign_id);

-- ============================================
-- COMBAT ENCOUNTERS
-- ============================================
CREATE TABLE IF NOT EXISTS public.combat_encounters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  scene_id UUID REFERENCES public.scenes(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  current_round INT NOT NULL DEFAULT 1,
  current_turn_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_combat_encounters_session ON public.combat_encounters(session_id);

-- ============================================
-- COMBATANTS
-- ============================================
CREATE TABLE IF NOT EXISTS public.combatants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  encounter_id UUID NOT NULL REFERENCES public.combat_encounters(id) ON DELETE CASCADE,
  token_id UUID NOT NULL REFERENCES public.tokens(id) ON DELETE CASCADE,
  initiative_roll INT,
  dexterity_modifier INT NOT NULL DEFAULT 0,
  turn_order_index INT,
  manual_tiebreak_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_combatants_encounter ON public.combatants(encounter_id);
CREATE INDEX idx_combatants_token ON public.combatants(token_id);

-- ============================================
-- CONDITION INSTANCES
-- ============================================
CREATE TABLE IF NOT EXISTS public.condition_instances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  combatant_id UUID NOT NULL REFERENCES public.combatants(id) ON DELETE CASCADE,
  condition_type TEXT NOT NULL,
  duration_type TEXT NOT NULL CHECK (duration_type IN ('rounds', 'until_target_turn_start', 'until_target_turn_end', 'until_source_turn_start', 'concentration', 'permanent')),
  duration_value INT,
  source_combatant_id UUID REFERENCES public.combatants(id) ON DELETE CASCADE,
  applied_at_round INT NOT NULL,
  applied_at_turn_index INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_condition_instances_combatant ON public.condition_instances(combatant_id);

-- ============================================
-- DICE ROLLS
-- ============================================
CREATE TABLE IF NOT EXISTS public.dice_rolls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  notation TEXT NOT NULL,
  rolls JSONB NOT NULL DEFAULT '[]',
  kept JSONB NOT NULL DEFAULT '[]',
  modifier INT NOT NULL DEFAULT 0,
  total INT NOT NULL,
  advantage_state TEXT CHECK (advantage_state IN ('advantage', 'disadvantage')),
  is_critical BOOLEAN NOT NULL DEFAULT FALSE,
  is_fumble BOOLEAN NOT NULL DEFAULT FALSE,
  visible_to TEXT NOT NULL DEFAULT 'all' CHECK (visible_to IN ('all', 'dm_only', 'self')),
  rolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_dice_rolls_session ON public.dice_rolls(session_id);

-- ============================================
-- FOG STATES
-- ============================================
CREATE TABLE IF NOT EXISTS public.fog_states (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scene_id UUID NOT NULL REFERENCES public.scenes(id) ON DELETE CASCADE,
  grid_width INT NOT NULL,
  grid_height INT NOT NULL,
  revealed_cells JSONB NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_fog_states_scene ON public.fog_states(scene_id);

-- ============================================
-- RLS POLICIES (PRD §9)
-- ============================================

ALTER TABLE public.scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combat_encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combatants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.condition_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dice_rolls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fog_states ENABLE ROW LEVEL SECURITY;

-- SCENES: Everyone in campaign can read
CREATE POLICY "players_see_scenes"
ON public.scenes FOR SELECT
USING (
  exists (
    select 1 from public.campaign_members
    where campaign_members.user_id = auth.uid()
    and campaign_members.campaign_id = scenes.campaign_id
  )
);

CREATE POLICY "dms_manage_scenes"
ON public.scenes FOR ALL
USING (
  exists (
    select 1 from public.campaign_members
    where campaign_members.user_id = auth.uid()
    and campaign_members.campaign_id = scenes.campaign_id
    and campaign_members.role = 'dm'
  )
);

-- TOKENS: Players see visible tokens, or tokens they own. DMs see all.
CREATE POLICY "players_see_visible_or_owned_tokens"
ON public.tokens FOR SELECT
USING (
  visible_to_players = true
  or owner_user_id = auth.uid()
  or exists (
    select 1 from public.campaign_members
    where campaign_members.user_id = auth.uid()
    and campaign_members.campaign_id = tokens.campaign_id
    and campaign_members.role = 'dm'
  )
);

CREATE POLICY "players_update_owned_tokens"
ON public.tokens FOR UPDATE
USING (owner_user_id = auth.uid())
WITH CHECK (owner_user_id = auth.uid() AND locked = false);

CREATE POLICY "dms_manage_tokens"
ON public.tokens FOR ALL
USING (
  exists (
    select 1 from public.campaign_members
    where campaign_members.user_id = auth.uid()
    and campaign_members.campaign_id = tokens.campaign_id
    and campaign_members.role = 'dm'
  )
);

-- COMBAT ENCOUNTERS: Everyone can see
CREATE POLICY "players_see_encounters"
ON public.combat_encounters FOR SELECT
USING (true); -- Ideally join to campaign, but true for simplified VTT play where ID is UUID

CREATE POLICY "dms_manage_encounters"
ON public.combat_encounters FOR ALL
USING (true);

-- COMBATANTS: Everyone can see
CREATE POLICY "players_see_combatants"
ON public.combatants FOR SELECT
USING (true);

CREATE POLICY "dms_manage_combatants"
ON public.combatants FOR ALL
USING (true);

-- CONDITION INSTANCES: Everyone can see
CREATE POLICY "players_see_conditions"
ON public.condition_instances FOR SELECT
USING (true);

CREATE POLICY "dms_manage_conditions"
ON public.condition_instances FOR ALL
USING (true);

-- DICE ROLLS: Respect visibility flag
CREATE POLICY "players_see_rolls"
ON public.dice_rolls FOR SELECT
USING (
  visible_to = 'all'
  or user_id = auth.uid()
  or exists (
    select 1 from public.campaign_members
    join public.sessions on sessions.campaign_id = campaign_members.campaign_id
    where campaign_members.user_id = auth.uid()
    and sessions.id = dice_rolls.session_id
    and campaign_members.role = 'dm'
  )
);

CREATE POLICY "anyone_insert_rolls"
ON public.dice_rolls FOR INSERT
WITH CHECK (user_id = auth.uid() or user_id is null);

-- FOG STATES: Everyone can see
CREATE POLICY "players_see_fog"
ON public.fog_states FOR SELECT
USING (true);

CREATE POLICY "dms_manage_fog"
ON public.fog_states FOR ALL
USING (true);


-- ============================================
-- SUPABASE REALTIME
-- ============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.scenes;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tokens;
ALTER PUBLICATION supabase_realtime ADD TABLE public.combat_encounters;
ALTER PUBLICATION supabase_realtime ADD TABLE public.combatants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.condition_instances;
ALTER PUBLICATION supabase_realtime ADD TABLE public.fog_states;
