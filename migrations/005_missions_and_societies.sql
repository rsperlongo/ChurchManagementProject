BEGIN;

CREATE SCHEMA IF NOT EXISTS missions;
CREATE SCHEMA IF NOT EXISTS societies;

CREATE TABLE missions.fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    field_type VARCHAR(20) NOT NULL CHECK (field_type IN ('NATIONAL', 'INTERNATIONAL')),
    country VARCHAR(100),
    region VARCHAR(255),
    agency VARCHAR(255),
    is_sensitive_location BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE missions.missionaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    person_id UUID REFERENCES core.persons(id) ON DELETE SET NULL,
    field_id UUID REFERENCES missions.fields(id) ON DELETE SET NULL,
    display_name VARCHAR(255) NOT NULL,
    missionary_type VARCHAR(20) NOT NULL CHECK (missionary_type IN ('INDIVIDUAL', 'COUPLE', 'FAMILY')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'COMPLETED')),
    agency_name VARCHAR(255),
    public_email VARCHAR(255),
    public_phone VARCHAR(30),
    is_sensitive BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE missions.support_commitments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    missionary_id UUID NOT NULL REFERENCES missions.missionaries(id) ON DELETE CASCADE,
    cost_center_id UUID NOT NULL REFERENCES finance.cost_centers(id),
    monthly_amount DECIMAL(15,2) NOT NULL CHECK (monthly_amount >= 0),
    currency VARCHAR(3) NOT NULL DEFAULT 'BRL',
    start_date DATE NOT NULL,
    end_date DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'COMPLETED')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    CONSTRAINT support_commitments_valid_period CHECK (end_date IS NULL OR start_date <= end_date)
);

CREATE TABLE societies.societies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    society_type VARCHAR(20) NOT NULL CHECK (society_type IN ('SAF', 'UMP', 'UPA', 'UCP', 'OTHER')),
    description TEXT,
    cost_center_id UUID REFERENCES finance.cost_centers(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE societies.memberships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    society_id UUID NOT NULL REFERENCES societies.societies(id) ON DELETE CASCADE,
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    membership_type VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (membership_type IN ('ACTIVE', 'COOPERATING', 'INACTIVE')),
    start_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(society_id, person_id, start_date)
);

CREATE TABLE societies.boards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    society_id UUID NOT NULL REFERENCES societies.societies(id) ON DELETE CASCADE,
    term_start DATE NOT NULL,
    term_end DATE,
    president_id UUID REFERENCES core.persons(id),
    vice_president_id UUID REFERENCES core.persons(id),
    secretary_id UUID REFERENCES core.persons(id),
    treasurer_id UUID REFERENCES core.persons(id),
    presbyter_counselor_id UUID REFERENCES core.persons(id),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT boards_valid_term CHECK (term_end IS NULL OR term_start <= term_end)
);

CREATE INDEX idx_missionaries_field ON missions.missionaries(field_id);
CREATE INDEX idx_missionaries_status ON missions.missionaries(status);
CREATE INDEX idx_support_commitments_missionary ON missions.support_commitments(missionary_id);
CREATE INDEX idx_support_commitments_status ON missions.support_commitments(status);
CREATE INDEX idx_society_memberships_society ON societies.memberships(society_id);
CREATE INDEX idx_society_memberships_person ON societies.memberships(person_id);
CREATE INDEX idx_society_boards_society ON societies.boards(society_id);

ALTER TABLE finance.cost_centers DROP CONSTRAINT IF EXISTS cost_centers_center_type_check;
ALTER TABLE finance.cost_centers ADD CONSTRAINT cost_centers_center_type_check
    CHECK (center_type IN (
        'CHURCH_HQ', 'IGREJA_SEDE', 'RECANTO', 'DEACON_BOARD',
        'MISSION', 'MISSOES', 'SOCIEDADES_INTERNAS', 'EDUCATION', 'OTHER'
    ));

INSERT INTO audit.audit_log (table_name, operation, new_data)
VALUES (
    'schema_migrations',
    'INSERT',
    '{"version": "005", "description": "Create missions and societies domains"}'
);

COMMIT;
