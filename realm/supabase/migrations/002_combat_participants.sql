-- Tier 0: Theater of the Mind — Combat Participants
-- Replaces token-based map rendering with participant-based roster management

CREATE TABLE IF NOT EXISTS public.combat_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  initiative_roll INT,
  hp_current INT NOT NULL DEFAULT 10,
  hp_max INT NOT NULL DEFAULT 10,
  conditions JSONB NOT NULL DEFAULT '[]',
  turn_order INT NOT NULL DEFAULT 0,
  portrait_emoji TEXT NOT NULL DEFAULT '⚔️',
  entity_type TEXT NOT NULL DEFAULT 'character' CHECK (entity_type IN ('character', 'monster')),
  dex_modifier INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_combat_participants_session ON public.combat_participants(session_id);

-- Add session-level fields for Tier 0
ALTER TABLE public.sessions ADD COLUMN IF NOT EXISTS dm_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE public.sessions ADD COLUMN IF NOT EXISTS active_participant_id UUID;
ALTER TABLE public.sessions ADD COLUMN IF NOT EXISTS round_number INT NOT NULL DEFAULT 0;

-- Session events table for timestamped event log
CREATE TABLE IF NOT EXISTS public.session_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID NOT NULL REFERENCES public.sessions(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('dice_roll', 'hp_change', 'condition_change', 'initiative', 'turn_advance', 'participant_added', 'participant_removed', 'session_start', 'session_end', 'chat')),
  actor_name TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_events_session ON public.session_events(session_id);
CREATE INDEX IF NOT EXISTS idx_session_events_created ON public.session_events(session_id, created_at);

-- RLS policies
ALTER TABLE public.combat_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_events ENABLE ROW LEVEL SECURITY;

-- Combat participants: session members can view, DMs can manage
CREATE POLICY "Session members can view participants" ON public.combat_participants FOR SELECT
  USING (session_id IN (
    SELECT s.id FROM public.sessions s
    JOIN public.campaign_members cm ON cm.campaign_id = s.campaign_id
    WHERE cm.user_id = auth.uid()
  ));

CREATE POLICY "DMs can manage participants" ON public.combat_participants FOR ALL
  USING (session_id IN (
    SELECT s.id FROM public.sessions s
    JOIN public.campaigns c ON c.id = s.campaign_id
    WHERE c.dm_user_id = auth.uid()
  ));

-- Session events: session members can view, any member can insert (for dice rolls etc)
CREATE POLICY "Session members can view events" ON public.session_events FOR SELECT
  USING (session_id IN (
    SELECT s.id FROM public.sessions s
    JOIN public.campaign_members cm ON cm.campaign_id = s.campaign_id
    WHERE cm.user_id = auth.uid()
  ));

CREATE POLICY "Session members can insert events" ON public.session_events FOR INSERT
  WITH CHECK (session_id IN (
    SELECT s.id FROM public.sessions s
    JOIN public.campaign_members cm ON cm.campaign_id = s.campaign_id
    WHERE cm.user_id = auth.uid()
  ));

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.combat_participants;
ALTER PUBLICATION supabase_realtime ADD TABLE public.session_events;
