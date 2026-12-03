CREATE TABLE public.organiser_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX organiser_links_event_id_idx ON public.organiser_links(event_id);
GRANT ALL ON public.organiser_links TO service_role;
ALTER TABLE public.organiser_links ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.organiser_packs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id),
  channel text NOT NULL CHECK (channel IN ('admin_dropbox','private_link')),
  link_id uuid REFERENCES public.organiser_links(id),
  sender text,
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received','processed','reversed','failed')),
  occurrence jsonb,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  reversed_at timestamptz
);
CREATE INDEX organiser_packs_event_id_idx ON public.organiser_packs(event_id);
CREATE INDEX organiser_packs_link_id_idx ON public.organiser_packs(link_id);
CREATE INDEX organiser_packs_created_at_idx ON public.organiser_packs(created_at DESC);
GRANT ALL ON public.organiser_packs TO service_role;
ALTER TABLE public.organiser_packs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.event_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id),
  series_prefix text,
  kind text NOT NULL CHECK (kind IN ('logo','photo','banner','course_map')),
  public_path text NOT NULL,
  alt text NOT NULL CHECK (length(btrim(alt)) BETWEEN 3 AND 300),
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  edition_date date,
  pack_id uuid REFERENCES public.organiser_packs(id),
  removed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX event_media_event_id_idx ON public.event_media(event_id) WHERE removed_at IS NULL;
CREATE INDEX event_media_series_prefix_idx ON public.event_media(series_prefix) WHERE removed_at IS NULL;
CREATE INDEX event_media_pack_id_idx ON public.event_media(pack_id);
GRANT ALL ON public.event_media TO service_role;
ALTER TABLE public.event_media ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.organiser_pack_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id uuid NOT NULL REFERENCES public.organiser_packs(id),
  kind text NOT NULL CHECK (kind IN ('document','image')),
  filename text NOT NULL,
  mime text NOT NULL,
  original_path text NOT NULL,
  display_path text,
  width integer,
  height integer,
  extracted_text text,
  classification jsonb,
  decision text NOT NULL DEFAULT 'pending' CHECK (decision IN ('pending','published','held','never','read')),
  reason text,
  rule_version text,
  media_id uuid REFERENCES public.event_media(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
CREATE INDEX organiser_pack_items_pack_id_idx ON public.organiser_pack_items(pack_id);
CREATE INDEX organiser_pack_items_media_id_idx ON public.organiser_pack_items(media_id);
CREATE INDEX organiser_pack_items_held_idx ON public.organiser_pack_items(decision) WHERE decision = 'held';
GRANT ALL ON public.organiser_pack_items TO service_role;
ALTER TABLE public.organiser_pack_items ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.organiser_pack_facts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pack_id uuid NOT NULL REFERENCES public.organiser_packs(id),
  item_id uuid REFERENCES public.organiser_pack_items(id),
  field text NOT NULL,
  value text NOT NULL,
  quote text NOT NULL,
  decision text NOT NULL CHECK (decision IN ('published','held','never','dropped','confirmed')),
  reason text NOT NULL,
  rule_version text NOT NULL,
  assertion_id uuid REFERENCES public.race_research_assertions(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX organiser_pack_facts_pack_id_idx ON public.organiser_pack_facts(pack_id);
CREATE INDEX organiser_pack_facts_item_id_idx ON public.organiser_pack_facts(item_id);
CREATE INDEX organiser_pack_facts_assertion_id_idx ON public.organiser_pack_facts(assertion_id);
CREATE INDEX organiser_pack_facts_held_idx ON public.organiser_pack_facts(decision) WHERE decision = 'held';
GRANT ALL ON public.organiser_pack_facts TO service_role;
ALTER TABLE public.organiser_pack_facts ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.race_research_batches ADD COLUMN origin text NOT NULL DEFAULT 'research' CHECK (origin IN ('research','organiser_direct'));

ALTER TABLE public.race_research_assertions DROP CONSTRAINT race_research_assertions_field_check;
ALTER TABLE public.race_research_assertions ADD CONSTRAINT race_research_assertions_field_check CHECK (field = ANY (ARRAY['start_time','chip_timed','course_profile','total_climb_m','surface','laps','cut_off','min_age','wheelchair_friendly','buggy_friendly','dogs_allowed','canicross','parking','public_transport','ugr_licence','entries_status','course_map_url','medal','tshirt','charity','fun_run','on_the_day','organiser_words']));