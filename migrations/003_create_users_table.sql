-- ============================================================================
-- Church Management System - Users Table Migration
-- ============================================================================
-- Version: 003
-- Description: Create users table for authentication
-- ============================================================================

BEGIN;

-- Create users table in public schema
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Authentication
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    
    -- Link to person
    person_id UUID REFERENCES core.persons(id) ON DELETE SET NULL,
    
    -- Role & Status
    role VARCHAR(20) NOT NULL DEFAULT 'USER' CHECK (role IN ('ADMIN', 'USER')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    
    -- Session Management
    refresh_token VARCHAR(500),
    last_login_at TIMESTAMP WITH TIME ZONE,
    last_login_ip VARCHAR(45),
    
    -- Password Reset
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMP WITH TIME ZONE,
    
    -- Email Verification
    email_verified BOOLEAN DEFAULT FALSE,
    verification_token VARCHAR(255),
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

-- Indexes
CREATE INDEX idx_users_username ON public.users(username);
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_person_id ON public.users(person_id);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_users_status ON public.users(status);

-- Comments
COMMENT ON TABLE public.users IS 'System users for authentication and authorization';
COMMENT ON COLUMN public.users.role IS 'User role: ADMIN (full access) or USER (limited access)';

COMMIT;

-- Register migration
INSERT INTO audit.audit_log (table_name, operation, new_data)
VALUES ('schema_migrations', 'INSERT', '{"version": "003", "description": "Create users table"}');
