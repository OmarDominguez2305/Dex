-- DEX: metadatos del inventario de cartas
-- Ejecutar una sola vez en Supabase SQL Editor.
alter table public.card_collection add column if not exists rarity text, add column if not exists awakening integer not null default 0, add column if not exists ability text;
alter table public.card_collection drop constraint if exists card_collection_awakening_check;
alter table public.card_collection add constraint card_collection_awakening_check check (awakening between 0 and 5);
