BEGIN;

CREATE TABLE IF NOT EXISTS portfolio_content (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kind text NOT NULL CHECK (kind IN ('projects', 'experiences', 'certifications')),
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    name text NOT NULL CHECK (btrim(name) <> ''),
    slug text UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    description text NOT NULL DEFAULT '',
    tech_stack text[] NOT NULL DEFAULT '{}',
    live_demo_url text,
    event_date date,
    issued_date date,
    image_url text,
    image_file text UNIQUE CHECK (image_file ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'),
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    CHECK ((image_url IS NOT NULL) <> (image_file IS NOT NULL)),
    CHECK (
        (kind = 'projects' AND slug IS NOT NULL AND event_date IS NULL AND issued_date IS NULL)
        OR (kind = 'experiences' AND slug IS NULL AND event_date IS NOT NULL AND issued_date IS NULL)
        OR (kind = 'certifications' AND slug IS NULL AND event_date IS NULL AND issued_date IS NOT NULL)
    ),
    CHECK (kind = 'projects' OR btrim(description) <> ''),
    CHECK (kind <> 'projects' OR status <> 'published' OR (
        btrim(description) <> '' AND cardinality(tech_stack) >= 1 AND live_demo_url IS NOT NULL
    ))
);

CREATE INDEX IF NOT EXISTS portfolio_content_list
ON portfolio_content (kind, status, created_at DESC);

-- Keep filesystem cleanup retryable if a process stops after a database commit.
CREATE TABLE IF NOT EXISTS media_cleanup (
    filename text PRIMARY KEY CHECK (filename ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$')
);

COMMIT;
