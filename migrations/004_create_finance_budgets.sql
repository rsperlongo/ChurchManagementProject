BEGIN;

CREATE TABLE finance.budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cost_center_id UUID NOT NULL REFERENCES finance.cost_centers(id),
    category_id UUID REFERENCES finance.categories(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    planned_amount DECIMAL(15, 2) NOT NULL CHECK (planned_amount > 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    CONSTRAINT budgets_valid_period CHECK (start_date <= end_date)
);

CREATE INDEX idx_budgets_cost_center ON finance.budgets(cost_center_id);
CREATE INDEX idx_budgets_category ON finance.budgets(category_id);
CREATE INDEX idx_budgets_period ON finance.budgets(start_date, end_date);
CREATE INDEX idx_budgets_active ON finance.budgets(is_active);

COMMENT ON TABLE finance.budgets IS
    'Budget limits by cost center, optional expense category, and date range';

INSERT INTO audit.audit_log (table_name, operation, new_data)
VALUES (
    'schema_migrations',
    'INSERT',
    '{"version": "004", "description": "Create finance budgets"}'
);

COMMIT;
