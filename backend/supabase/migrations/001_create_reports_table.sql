-- Migración inicial para la persistencia de reportes de páginas en Supabase.
-- Si se habilita Row Level Security (RLS) en public.page_reports, el backend
-- debe utilizar la clave service_role en la variable de entorno SUPABASE_KEY.

create extension if not exists pgcrypto;

create table if not exists public.page_reports (
    id uuid primary key default gen_random_uuid(),
    url text check (url is null or char_length(url) <= 2048),
    domain text not null check (char_length(domain) between 1 and 253),
    reasons text[] not null default '{}',
    rating smallint not null check (rating >= 0 and rating <= 100),
    selected_text text check (selected_text is null or char_length(selected_text) <= 1000),
    details text check (details is null or char_length(details) <= 500),
    evidence_ref text check (evidence_ref is null or char_length(evidence_ref) <= 255),
    created_at timestamptz not null default now()
);

create index if not exists idx_page_reports_created_at
    on public.page_reports (created_at desc);

create index if not exists idx_page_reports_domain
    on public.page_reports (domain);
