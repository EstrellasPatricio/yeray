-- Esquema para el módulo de reporte de páginas (Yeray)
-- Cumple con:
--   - IdsNoPredecibles (UUID v4)
--   - MM_Auth / MM_Privacidad / Autorizacion (user_id + RLS por auth.uid())
--   - Minimizacion (normalized_url sin query string ni fragmento)
--   - MM_Validacion (restricciones CHECK en longitudes, rangos, etiquetas y MIME)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.page_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    domain text NOT NULL CHECK (char_length(domain) BETWEEN 1 AND 253),
    normalized_url text NOT NULL CHECK (char_length(normalized_url) BETWEEN 1 AND 1024 AND normalized_url !~ '[?#]'),
    tags text[] NOT NULL CHECK (
        cardinality(tags) BETWEEN 1 AND 8
        AND tags <@ ARRAY['phishing', 'price', 'privacy', 'pressure', 'payment', 'fakeDomain', 'download', 'other']::text[]
    ),
    rating smallint NOT NULL CHECK (rating BETWEEN 0 AND 100),
    selected_text text NOT NULL DEFAULT '' CHECK (char_length(selected_text) <= 1000),
    details text NOT NULL DEFAULT '' CHECK (char_length(details) <= 240),
    evidence_name text CHECK (evidence_name IS NULL OR char_length(evidence_name) <= 120),
    evidence_mime_type text CHECK (evidence_mime_type IS NULL OR evidence_mime_type IN ('image/png', 'image/jpeg', 'image/webp')),
    evidence_size_bytes integer CHECK (evidence_size_bytes IS NULL OR (evidence_size_bytes > 0 AND evidence_size_bytes <= 5242880)),
    verdict_level text NOT NULL DEFAULT 'pending' CHECK (verdict_level IN ('pending', 'safe', 'suspicious', 'risk')),
    external_risk_level text NOT NULL DEFAULT 'unavailable' CHECK (external_risk_level IN ('unavailable', 'safe', 'suspicious', 'risk')),
    ai_risk_level text NOT NULL DEFAULT 'unavailable' CHECK (ai_risk_level IN ('unavailable', 'safe', 'suspicious', 'risk')),
    effective_risk_score smallint CHECK (effective_risk_score IS NULL OR effective_risk_score BETWEEN 0 AND 100),
    prompt_injection_suspected boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_page_reports_user_created
    ON public.page_reports (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_page_reports_url_created
    ON public.page_reports (normalized_url, created_at DESC);

ALTER TABLE public.page_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "page_reports_select_own" ON public.page_reports;
CREATE POLICY "page_reports_select_own"
    ON public.page_reports
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "page_reports_insert_own" ON public.page_reports;
CREATE POLICY "page_reports_insert_own"
    ON public.page_reports
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);
