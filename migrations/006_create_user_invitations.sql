BEGIN;

CREATE TABLE public.user_invitations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    accepted_at TIMESTAMPTZ,
    invited_by UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_invitations_person_id
    ON public.user_invitations(person_id);
CREATE INDEX idx_user_invitations_pending
    ON public.user_invitations(person_id, expires_at)
    WHERE accepted_at IS NULL;

COMMENT ON TABLE public.user_invitations IS
    'Single-use, expiring invitations for eligible church leaders to create admin accounts';

INSERT INTO audit.audit_log (table_name, operation, new_data)
VALUES (
    'schema_migrations',
    'INSERT',
    '{"version": "006", "description": "Create leader account invitations"}'
);

COMMIT;
