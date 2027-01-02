# Esquema de referência

```sql
-- ============================================================================
-- SCHEMA: CORE (Membresia e Cadastros Base)
-- ============================================================================

-- Tabela: Pessoas (unifica membros e visitantes)
CREATE TABLE core.persons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Dados pessoais básicos
    full_name VARCHAR(255) NOT NULL,
    preferred_name VARCHAR(100),
    cpf VARCHAR(14) UNIQUE,
    rg VARCHAR(20),
    birth_date DATE,
    gender VARCHAR(20) CHECK (gender IN ('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY')),
    marital_status VARCHAR(30) CHECK (marital_status IN ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED')),
    
    -- Contato
    email VARCHAR(255),
    phone VARCHAR(20),
    mobile VARCHAR(20),
    
    -- Endereço
    address_street VARCHAR(255),
    address_number VARCHAR(20),
    address_complement VARCHAR(100),
    address_neighborhood VARCHAR(100),
    address_city VARCHAR(100),
    address_state VARCHAR(2),
    address_zipcode VARCHAR(10),
    
    -- Status eclesiástico
    membership_status VARCHAR(30) NOT NULL DEFAULT 'VISITOR' CHECK (
        membership_status IN (
            'VISITOR',              -- Visitante
            'CONGREGANT',           -- Congregado (frequentador)
            'NON_COMMUNING',        -- Membro não-comungante (batizado, não professou fé)
            'COMMUNING',            -- Membro comungante (batizado e professou fé)
            'INACTIVE',             -- Membro inativo
            'TRANSFERRED',          -- Transferido para outra igreja
            'EXCLUDED',             -- Disciplinado/excluído
            'DECEASED'              -- Falecido
        )
    ),
    
    -- Datas eclesiásticas
    baptism_date DATE,
    profession_of_faith_date DATE,
    membership_date DATE,
    inactive_date DATE,
    inactive_reason TEXT,
    
    -- Igreja de origem/destino (para transferências)
    origin_church VARCHAR(255),
    transfer_destination_church VARCHAR(255),
    
    -- Foto
    photo_url VARCHAR(500),
    
    -- Observações
    notes TEXT,
    
    -- LGPD e privacidade
    data_processing_consent BOOLEAN DEFAULT FALSE,
    data_processing_consent_date TIMESTAMP WITH TIME ZONE,
    public_directory BOOLEAN DEFAULT TRUE, -- Permite aparecer em lista pública
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

-- Índices para busca eficiente
CREATE INDEX idx_persons_full_name ON core.persons USING gin(to_tsvector('portuguese', full_name));
CREATE INDEX idx_persons_membership_status ON core.persons(membership_status);
CREATE INDEX idx_persons_email ON core.persons(email);
CREATE INDEX idx_persons_cpf ON core.persons(cpf);
CREATE INDEX idx_persons_created_at ON core.persons(created_at);

COMMENT ON TABLE core.persons IS 'Cadastro unificado de pessoas (membros e visitantes)';
COMMENT ON COLUMN core.persons.membership_status IS 'Status eclesiástico seguindo modelo presbiteriano';

-- ============================================================================

-- Tabela: Famílias (Households)
CREATE TABLE core.households (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    name VARCHAR(255) NOT NULL,
    household_type VARCHAR(30) DEFAULT 'FAMILY' CHECK (
        household_type IN ('FAMILY', 'SINGLE', 'COUPLE', 'OTHER')
    ),
    
    -- Endereço principal (pode ser diferente dos membros)
    address_street VARCHAR(255),
    address_number VARCHAR(20),
    address_complement VARCHAR(100),
    address_neighborhood VARCHAR(100),
    address_city VARCHAR(100),
    address_state VARCHAR(2),
    address_zipcode VARCHAR(10),
    
    -- Contato principal
    primary_phone VARCHAR(20),
    primary_email VARCHAR(255),
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_households_name ON core.households(name);
COMMENT ON TABLE core.households IS 'Famílias e agrupamentos domésticos';

-- ============================================================================

-- Tabela: Membros da Família
CREATE TABLE core.household_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    household_id UUID NOT NULL REFERENCES core.households(id) ON DELETE CASCADE,
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    relationship VARCHAR(50) CHECK (
        relationship IN (
            'HEAD',           -- Chefe/responsável
            'SPOUSE',         -- Cônjuge
            'CHILD',          -- Filho(a)
            'PARENT',         -- Pai/Mãe
            'SIBLING',        -- Irmão(ã)
            'GRANDPARENT',    -- Avô/Avó
            'GRANDCHILD',     -- Neto(a)
            'OTHER_RELATIVE', -- Outro parente
            'GUARDIAN',       -- Tutor/guardião
            'WARD',           -- Tutelado
            'OTHER'           -- Outro
        )
    ),
    
    is_primary_contact BOOLEAN DEFAULT FALSE,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(household_id, person_id)
);

CREATE INDEX idx_household_members_household ON core.household_members(household_id);
CREATE INDEX idx_household_members_person ON core.household_members(person_id);
COMMENT ON TABLE core.household_members IS 'Relacionamento entre pessoas e famílias';

-- ============================================================================

-- Tabela: Log de Visitantes
CREATE TABLE core.visitor_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    visit_date DATE NOT NULL,
    service_type VARCHAR(50) CHECK (
        service_type IN ('SUNDAY_MORNING', 'SUNDAY_EVENING', 'WEDNESDAY', 'SPECIAL_EVENT', 'OTHER')
    ),
    
    -- Como conheceu a igreja
    how_found_church VARCHAR(100),
    invited_by UUID REFERENCES core.persons(id), -- Quem convidou
    
    -- Follow-up
    follow_up_status VARCHAR(30) DEFAULT 'NEW' CHECK (
        follow_up_status IN (
            'NEW',              -- Novo registro
            'CONTACTED',        -- Contato inicial feito
            'ASSIGNED_PASTOR',  -- Atribuído a um pastor
            'VISITED',          -- Visita pastoral realizada
            'INTEGRATED',       -- Integrado à igreja
            'NO_INTEREST',      -- Sem interesse
            'LOST_CONTACT'      -- Perdeu contato
        )
    ),
    assigned_to UUID REFERENCES core.persons(id), -- Pastor responsável
    contact_date DATE,
    visit_scheduled_date DATE,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID
);

CREATE INDEX idx_visitor_logs_person ON core.visitor_logs(person_id);
CREATE INDEX idx_visitor_logs_visit_date ON core.visitor_logs(visit_date);
CREATE INDEX idx_visitor_logs_follow_up_status ON core.visitor_logs(follow_up_status);
CREATE INDEX idx_visitor_logs_assigned_to ON core.visitor_logs(assigned_to);
COMMENT ON TABLE core.visitor_logs IS 'Registro e acompanhamento de visitantes';

-- ============================================================================

-- Tabela: Histórico de Movimentação Eclesiástica
CREATE TABLE core.membership_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    event_type VARCHAR(50) NOT NULL CHECK (
        event_type IN (
            'BAPTISM',              -- Batismo
            'PROFESSION_OF_FAITH',  -- Profissão de fé
            'TRANSFER_IN',          -- Transferência de entrada
            'TRANSFER_OUT',         -- Transferência de saída
            'JURISDITION',          -- Jurisdição (aceito sob jurisdição)
            'REACTIVATION',         -- Reativação
            'INACTIVE',             -- Tornado inativo
            'DISCIPLINE',           -- Disciplina eclesiástica
            'RESTORATION',          -- Restauração após disciplina
            'DEATH'                 -- Falecimento
        )
    ),
    
    event_date DATE NOT NULL,
    
    -- Dados específicos do evento
    previous_status VARCHAR(30),
    new_status VARCHAR(30),
    church_name VARCHAR(255), -- Igreja de origem ou destino
    
    -- Documento/ata que registra
    council_resolution_id UUID, -- Referência para ata do conselho (será criada depois)
    
    -- Descrição
    description TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID
);

CREATE INDEX idx_membership_history_person ON core.membership_history(person_id);
CREATE INDEX idx_membership_history_event_date ON core.membership_history(event_date);
CREATE INDEX idx_membership_history_event_type ON core.membership_history(event_type);
COMMENT ON TABLE core.membership_history IS 'Histórico de movimentações eclesiásticas dos membros';

-- ============================================================================
-- SCHEMA: GOVERNANCE (Governança e Órgãos Internos)
-- ============================================================================

-- Tabela: Cargos/Funções Eclesiásticas
CREATE TABLE governance.ecclesiastical_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    role_type VARCHAR(50) NOT NULL CHECK (
        role_type IN (
            'SENIOR_PASTOR',        -- Pastor Titular
            'ASSISTANT_PASTOR',     -- Pastor Auxiliar
            'ELDER',                -- Presbítero
            'DEACON',               -- Diácono
            'MISSIONARY',           -- Missionário
            'EVANGELIST',           -- Evangelista
            'MUSIC_LEADER',         -- Líder de Louvor
            'SECRETARY',            -- Secretário
            'TREASURER'             -- Tesoureiro
        )
    ),
    
    -- Datas do mandato
    start_date DATE NOT NULL,
    end_date DATE, -- NULL = mandato ativo
    ordination_date DATE, -- Data de ordenação (para pastores e oficiais)
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_ecclesiastical_roles_person ON governance.ecclesiastical_roles(person_id);
CREATE INDEX idx_ecclesiastical_roles_type ON governance.ecclesiastical_roles(role_type);
CREATE INDEX idx_ecclesiastical_roles_active ON governance.ecclesiastical_roles(is_active);
COMMENT ON TABLE governance.ecclesiastical_roles IS 'Cargos e funções eclesiásticas (mandatos com data de início e fim)';

-- ============================================================================

-- Tabela: Órgãos Colegiados (Conselho, Junta Diaconal, etc)
CREATE TABLE governance.councils (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    name VARCHAR(255) NOT NULL,
    council_type VARCHAR(50) NOT NULL CHECK (
        council_type IN (
            'CHURCH_COUNCIL',    -- Conselho da Igreja
            'DEACON_BOARD',      -- Junta Diaconal
            'PRESBYTERY',        -- Presbitério (externo)
            'SYNOD',             -- Sínodo (externo)
            'OTHER'              -- Outro
        )
    ),
    
    description TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE governance.councils IS 'Órgãos colegiados da igreja';

-- ============================================================================

-- Tabela: Reuniões
CREATE TABLE governance.meetings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    council_id UUID NOT NULL REFERENCES governance.councils(id) ON DELETE CASCADE,
    
    meeting_number INTEGER, -- Número da reunião no ano
    meeting_date DATE NOT NULL,
    meeting_time TIME,
    location VARCHAR(255),
    
    meeting_type VARCHAR(50) CHECK (
        meeting_type IN ('ORDINARY', 'EXTRAORDINARY', 'EMERGENCY')
    ),
    
    -- Status
    status VARCHAR(30) DEFAULT 'SCHEDULED' CHECK (
        status IN ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
    ),
    
    -- Presidente e secretário da reunião
    presided_by UUID REFERENCES core.persons(id),
    secretary UUID REFERENCES core.persons(id),
    
    -- Pauta
    agenda TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_meetings_council ON governance.meetings(council_id);
CREATE INDEX idx_meetings_date ON governance.meetings(meeting_date);
CREATE INDEX idx_meetings_status ON governance.meetings(status);
COMMENT ON TABLE governance.meetings IS 'Reuniões dos órgãos colegiados';

-- ============================================================================

-- Tabela: Atas/Resoluções
CREATE TABLE governance.resolutions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    meeting_id UUID NOT NULL REFERENCES governance.meetings(id) ON DELETE CASCADE,
    
    resolution_number VARCHAR(50), -- Ex: "001/2024"
    title VARCHAR(255) NOT NULL,
    
    -- Tipo de resolução
    resolution_type VARCHAR(50) CHECK (
        resolution_type IN (
            'ADMISSION',          -- Admissão de membros
            'TRANSFER',           -- Transferência
            'DISCIPLINE',         -- Disciplina
            'FINANCIAL',          -- Decisão financeira
            'ADMINISTRATIVE',     -- Administrativa
            'DOCTRINAL',          -- Doutrinária
            'OTHER'               -- Outra
        )
    ),
    
    -- Conteúdo
    content TEXT NOT NULL,
    
    -- Votação
    votes_for INTEGER,
    votes_against INTEGER,
    votes_abstention INTEGER,
    
    -- Status
    status VARCHAR(30) DEFAULT 'APPROVED' CHECK (
        status IN ('DRAFT', 'APPROVED', 'REJECTED', 'REVOKED')
    ),
    
    -- LGPD - Sigilo
    is_confidential BOOLEAN DEFAULT FALSE,
    confidential_reason TEXT,
    
    -- Anexos
    attachments JSONB, -- Array de URLs ou metadados de arquivos
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_resolutions_meeting ON governance.resolutions(meeting_id);
CREATE INDEX idx_resolutions_type ON governance.resolutions(resolution_type);
CREATE INDEX idx_resolutions_status ON governance.resolutions(status);
COMMENT ON TABLE governance.resolutions IS 'Resoluções e atas de reuniões';

-- Atualizar referência em membership_history
ALTER TABLE core.membership_history 
    ADD CONSTRAINT fk_membership_history_resolution 
    FOREIGN KEY (council_resolution_id) 
    REFERENCES governance.resolutions(id) ON DELETE SET NULL;

-- ============================================================================
-- SCHEMA: FINANCE (Gestão Financeira)
-- ============================================================================

-- Tabela: Centros de Custo
CREATE TABLE finance.cost_centers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    
    center_type VARCHAR(50) NOT NULL CHECK (
        center_type IN (
            'CHURCH_HQ',          -- Igreja Sede
            'RECANTO',            -- Recanto Presbiteriano
            'DEACON_BOARD',       -- Junta Diaconal / Assistência Social
            'MISSION',            -- Missões
            'EDUCATION',          -- Educação (EBD, Seminários)
            'OTHER'               -- Outro
        )
    ),
    
    description TEXT,
    
    -- Hierarquia
    parent_id UUID REFERENCES finance.cost_centers(id),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_cost_centers_code ON finance.cost_centers(code);
CREATE INDEX idx_cost_centers_type ON finance.cost_centers(center_type);
CREATE INDEX idx_cost_centers_active ON finance.cost_centers(is_active);
COMMENT ON TABLE finance.cost_centers IS 'Centros de custo para segregação financeira';

-- ============================================================================

-- Tabela: Categorias de Transações
CREATE TABLE finance.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    
    category_type VARCHAR(10) NOT NULL CHECK (category_type IN ('INCOME', 'EXPENSE')),
    
    -- Hierarquia
    parent_id UUID REFERENCES finance.categories(id),
    
    description TEXT,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_categories_code ON finance.categories(code);
CREATE INDEX idx_categories_type ON finance.categories(category_type);
CREATE INDEX idx_categories_active ON finance.categories(is_active);
COMMENT ON TABLE finance.categories IS 'Categorias de receitas e despesas';

-- ============================================================================

-- Tabela: Contas Bancárias / Caixas
CREATE TABLE finance.accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    name VARCHAR(255) NOT NULL,
    account_type VARCHAR(30) NOT NULL CHECK (
        account_type IN ('BANK_ACCOUNT', 'CASH', 'INVESTMENT', 'OTHER')
    ),
    
    -- Dados bancários
    bank_name VARCHAR(100),
    bank_code VARCHAR(10),
    agency VARCHAR(20),
    account_number VARCHAR(30),
    
    -- Vinculação a centro de custo
    cost_center_id UUID REFERENCES finance.cost_centers(id),
    
    -- Saldo inicial
    initial_balance DECIMAL(15,2) DEFAULT 0.00,
    initial_balance_date DATE,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_accounts_type ON finance.accounts(account_type);
CREATE INDEX idx_accounts_cost_center ON finance.accounts(cost_center_id);
CREATE INDEX idx_accounts_active ON finance.accounts(is_active);
COMMENT ON TABLE finance.accounts IS 'Contas bancárias e caixas';

-- ============================================================================

-- Tabela: Transações Financeiras
CREATE TABLE finance.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Tipo de transação
    transaction_type VARCHAR(20) NOT NULL CHECK (
        transaction_type IN ('INCOME', 'EXPENSE', 'TRANSFER')
    ),
    
    -- Data e hora
    transaction_date DATE NOT NULL,
    transaction_time TIME DEFAULT CURRENT_TIME,
    competence_date DATE, -- Mês de competência
    
    -- Valores
    amount DECIMAL(15,2) NOT NULL CHECK (amount > 0),
    
    -- Conta de origem/destino
    account_id UUID NOT NULL REFERENCES finance.accounts(id),
    destination_account_id UUID REFERENCES finance.accounts(id), -- Para transferências
    
    -- Categoria e centro de custo
    category_id UUID REFERENCES finance.categories(id),
    cost_center_id UUID NOT NULL REFERENCES finance.cost_centers(id),
    
    -- Pessoa relacionada (doador/beneficiário)
    person_id UUID REFERENCES core.persons(id), -- Dízimo nominal ou beneficiário
    
    -- Descrição
    description VARCHAR(500) NOT NULL,
    notes TEXT,
    
    -- Documento
    document_number VARCHAR(100),
    receipt_url VARCHAR(500),
    
    -- Forma de pagamento
    payment_method VARCHAR(30) CHECK (
        payment_method IN (
            'CASH',           -- Dinheiro
            'CHECK',          -- Cheque
            'DEBIT_CARD',     -- Cartão de débito
            'CREDIT_CARD',    -- Cartão de crédito
            'PIX',            -- PIX
            'BANK_TRANSFER',  -- Transferência bancária
            'BANK_SLIP',      -- Boleto
            'OTHER'           -- Outro
        )
    ),
    
    -- Recorrência
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_id UUID, -- Agrupa transações recorrentes
    
    -- Status
    status VARCHAR(30) DEFAULT 'COMPLETED' CHECK (
        status IN ('PENDING', 'COMPLETED', 'CANCELLED', 'REVERSED')
    ),
    
    -- Conciliação bancária
    reconciled BOOLEAN DEFAULT FALSE,
    reconciled_at TIMESTAMP WITH TIME ZONE,
    reconciled_by UUID,
    
    -- LGPD - Para doações nominais sensíveis
    is_sensitive BOOLEAN DEFAULT FALSE,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_transactions_date ON finance.transactions(transaction_date);
CREATE INDEX idx_transactions_type ON finance.transactions(transaction_type);
CREATE INDEX idx_transactions_account ON finance.transactions(account_id);
CREATE INDEX idx_transactions_category ON finance.transactions(category_id);
CREATE INDEX idx_transactions_cost_center ON finance.transactions(cost_center_id);
CREATE INDEX idx_transactions_person ON finance.transactions(person_id);
CREATE INDEX idx_transactions_status ON finance.transactions(status);
CREATE INDEX idx_transactions_competence ON finance.transactions(competence_date);
COMMENT ON TABLE finance.transactions IS 'Todas as transações financeiras (receitas, despesas, transferências)';

-- ============================================================================

-- Tabela: Orçamentos por centro de custo e período
CREATE TABLE finance.budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cost_center_id UUID NOT NULL REFERENCES finance.cost_centers(id),
    category_id UUID REFERENCES finance.categories(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    planned_amount DECIMAL(15,2) NOT NULL CHECK (planned_amount > 0),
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

-- Realized budget totals are calculated from completed expense transactions
-- within the budget period and matching cost center/category.

-- ============================================================================

-- Tabela: Dízimos e Ofertas (tracking específico)
CREATE TABLE finance.tithes_offerings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    transaction_id UUID NOT NULL REFERENCES finance.transactions(id) ON DELETE CASCADE,
    person_id UUID REFERENCES core.persons(id), -- NULL = oferta anônima
    
    offering_type VARCHAR(30) NOT NULL CHECK (
        offering_type IN (
            'TITHE',              -- Dízimo
            'GENERAL_OFFERING',   -- Oferta geral
            'MISSION',            -- Oferta de missões
            'SOCIAL_ACTION',      -- Ação social
            'BUILDING_FUND',      -- Fundo de construção
            'SPECIAL',            -- Oferta especial
            'OTHER'               -- Outra
        )
    ),
    
    service_date DATE, -- Data do culto/evento
    
    -- Envelope numerado (prática comum)
    envelope_number INTEGER,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tithes_offerings_transaction ON finance.tithes_offerings(transaction_id);
CREATE INDEX idx_tithes_offerings_person ON finance.tithes_offerings(person_id);
CREATE INDEX idx_tithes_offerings_type ON finance.tithes_offerings(offering_type);
CREATE INDEX idx_tithes_offerings_service_date ON finance.tithes_offerings(service_date);
COMMENT ON TABLE finance.tithes_offerings IS 'Dízimos e ofertas com tracking específico';

-- ============================================================================
-- SCHEMA: EVENTS (Eventos da Igreja e Recanto)
-- ============================================================================

-- Tabela: Eventos
CREATE TABLE events.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Escopo do evento (isolamento Igreja x Recanto)
    event_scope VARCHAR(20) NOT NULL CHECK (
        event_scope IN ('CHURCH', 'RECANTO')
    ),
    
    -- Dados básicos
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    event_type VARCHAR(50) CHECK (
        event_type IN (
            'WORSHIP_SERVICE',    -- Culto
            'PRAYER_MEETING',     -- Reunião de oração
            'BIBLE_STUDY',        -- Estudo bíblico
            'RETREAT',            -- Retiro
            'CONFERENCE',         -- Conferência
            'WEDDING',            -- Casamento
            'FUNERAL',            -- Funeral
            'BAPTISM_SERVICE',    -- Batismo
            'COMMUNION',          -- Santa Ceia
            'SPECIAL_EVENT',      -- Evento especial
            'OTHER'               -- Outro
        )
    ),
    
    -- Datas
    start_date DATE NOT NULL,
    end_date DATE,
    start_time TIME,
    end_time TIME,
    
    -- Local
    location VARCHAR(255),
    address TEXT,
    
    -- Capacidade e inscrições
    max_participants INTEGER,
    requires_registration BOOLEAN DEFAULT FALSE,
    registration_deadline DATE,
    
    -- Valores
    has_fee BOOLEAN DEFAULT FALSE,
    fee_amount DECIMAL(10,2),
    
    -- Centro de custo (segregação financeira)
    cost_center_id UUID REFERENCES finance.cost_centers(id),
    
    -- Organizador/responsável
    organizer_id UUID REFERENCES core.persons(id),
    
    -- Status
    status VARCHAR(30) DEFAULT 'SCHEDULED' CHECK (
        status IN ('DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')
    ),
    
    -- Publicação
    is_public BOOLEAN DEFAULT TRUE,
    published_at TIMESTAMP WITH TIME ZONE,
    
    -- Mídia
    banner_url VARCHAR(500),
    attachments JSONB,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_events_scope ON events.events(event_scope);
CREATE INDEX idx_events_start_date ON events.events(start_date);
CREATE INDEX idx_events_type ON events.events(event_type);
CREATE INDEX idx_events_status ON events.events(status);
CREATE INDEX idx_events_cost_center ON events.events(cost_center_id);
COMMENT ON TABLE events.events IS 'Eventos da igreja e do Recanto Presbiteriano (segregados por escopo)';

-- ============================================================================

-- Tabela: Participantes de Eventos
CREATE TABLE events.participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    event_id UUID NOT NULL REFERENCES events.events(id) ON DELETE CASCADE,
    person_id UUID REFERENCES core.persons(id), -- NULL para inscrições externas
    
    -- Para participantes externos (não cadastrados)
    external_name VARCHAR(255),
    external_email VARCHAR(255),
    external_phone VARCHAR(20),
    external_cpf VARCHAR(14),
    
    -- Inscrição
    registration_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    registration_status VARCHAR(30) DEFAULT 'PENDING' CHECK (
        registration_status IN (
            'PENDING',        -- Aguardando confirmação
            'CONFIRMED',      -- Confirmado
            'WAITLIST',       -- Lista de espera
            'CANCELLED',      -- Cancelado
            'NO_SHOW'         -- Não compareceu
        )
    ),
    
    -- Pagamento
    payment_status VARCHAR(30) DEFAULT 'PENDING' CHECK (
        payment_status IN ('PENDING', 'PAID', 'PARTIAL', 'REFUNDED', 'WAIVED')
    ),
    amount_paid DECIMAL(10,2),
    payment_date DATE,
    payment_method VARCHAR(30),
    
    -- Check-in
    checked_in BOOLEAN DEFAULT FALSE,
    check_in_time TIMESTAMP WITH TIME ZONE,
    
    -- Observações
    notes TEXT,
    special_needs TEXT, -- Necessidades especiais (alimentação, acessibilidade, etc)
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_participants_event ON events.participants(event_id);
CREATE INDEX idx_participants_person ON events.participants(person_id);
CREATE INDEX idx_participants_registration_status ON events.participants(registration_status);
CREATE INDEX idx_participants_payment_status ON events.participants(payment_status);
COMMENT ON TABLE events.participants IS 'Participantes e inscrições em eventos (permite externos)';

-- ============================================================================
-- SCHEMA: SCHEDULES (Escalas de Serviço)
-- ============================================================================

-- Tabela: Departamentos/Ministérios
CREATE TABLE schedules.departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    
    department_type VARCHAR(50) NOT NULL CHECK (
        department_type IN (
            'DEACON_BOARD',      -- Diaconia
            'SUNDAY_SCHOOL',     -- EBD
            'WELCOME_TEAM',      -- Boas-vindas
            'WORSHIP',           -- Louvor
            'MULTIMEDIA',        -- Multimídia
            'SECURITY',          -- Segurança
            'PARKING',           -- Estacionamento
            'CHILDCARE',         -- Berçário/Infantil
            'KITCHEN',           -- Cozinha
            'CLEANING',          -- Limpeza
            'OTHER'              -- Outro
        )
    ),
    
    description TEXT,
    
    -- Líder do departamento
    leader_id UUID REFERENCES core.persons(id),
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_departments_code ON schedules.departments(code);
CREATE INDEX idx_departments_type ON schedules.departments(department_type);
CREATE INDEX idx_departments_active ON schedules.departments(is_active);
COMMENT ON TABLE schedules.departments IS 'Departamentos e ministérios da igreja';

-- ============================================================================

-- Tabela: Voluntários/Membros de Departamentos
CREATE TABLE schedules.department_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    department_id UUID NOT NULL REFERENCES schedules.departments(id) ON DELETE CASCADE,
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    role VARCHAR(100), -- Ex: "Professor", "Diácono de Plantão", "Recepcionista"
    
    -- Datas
    start_date DATE NOT NULL,
    end_date DATE,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(department_id, person_id, start_date)
);

CREATE INDEX idx_department_members_department ON schedules.department_members(department_id);
CREATE INDEX idx_department_members_person ON schedules.department_members(person_id);
CREATE INDEX idx_department_members_active ON schedules.department_members(is_active);
COMMENT ON TABLE schedules.department_members IS 'Membros dos departamentos/ministérios';

-- ============================================================================

-- Tabela: Escala Mestre
CREATE TABLE schedules.schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    department_id UUID NOT NULL REFERENCES schedules.departments(id) ON DELETE CASCADE,
    
    -- Referência ao evento (se for escala para evento específico)
    event_id UUID REFERENCES events.events(id) ON DELETE CASCADE,
    
    -- Data e horário
    schedule_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    
    -- Descrição
    title VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Número de pessoas necessárias
    required_people INTEGER DEFAULT 1,
    
    -- Status
    status VARCHAR(30) DEFAULT 'DRAFT' CHECK (
        status IN ('DRAFT', 'PUBLISHED', 'COMPLETED', 'CANCELLED')
    ),
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_schedules_department ON schedules.schedules(department_id);
CREATE INDEX idx_schedules_event ON schedules.schedules(event_id);
CREATE INDEX idx_schedules_date ON schedules.schedules(schedule_date);
CREATE INDEX idx_schedules_status ON schedules.schedules(status);
COMMENT ON TABLE schedules.schedules IS 'Escalas de serviço (cultos, eventos, aulas)';

-- ============================================================================

-- Tabela: Pessoas Escaladas
CREATE TABLE schedules.schedule_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    schedule_id UUID NOT NULL REFERENCES schedules.schedules(id) ON DELETE CASCADE,
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    -- Status da atribuição
    assignment_status VARCHAR(30) DEFAULT 'ASSIGNED' CHECK (
        assignment_status IN (
            'ASSIGNED',       -- Escalado
            'CONFIRMED',      -- Confirmado pela pessoa
            'DECLINED',       -- Recusou
            'COMPLETED',      -- Serviço cumprido
            'ABSENT',         -- Faltou
            'REPLACED'        -- Substituído
        )
    ),
    
    -- Substituição
    replaced_by UUID REFERENCES core.persons(id),
    replacement_reason TEXT,
    
    -- Notificação
    notified_at TIMESTAMP WITH TIME ZONE,
    confirmed_at TIMESTAMP WITH TIME ZONE,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(schedule_id, person_id)
);

CREATE INDEX idx_schedule_assignments_schedule ON schedules.schedule_assignments(schedule_id);
CREATE INDEX idx_schedule_assignments_person ON schedules.schedule_assignments(person_id);
CREATE INDEX idx_schedule_assignments_status ON schedules.schedule_assignments(assignment_status);
COMMENT ON TABLE schedules.schedule_assignments IS 'Atribuições de pessoas nas escalas';

-- ============================================================================

-- Tabela: Indisponibilidades
CREATE TABLE schedules.unavailabilities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    reason TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CHECK (end_date >= start_date)
);

CREATE INDEX idx_unavailabilities_person ON schedules.unavailabilities(person_id);
CREATE INDEX idx_unavailabilities_dates ON schedules.unavailabilities(start_date, end_date);
COMMENT ON TABLE schedules.unavailabilities IS 'Períodos de indisponibilidade dos voluntários';

-- ============================================================================

-- Tabela: EBD - Turmas
CREATE TABLE schedules.sunday_school_classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    name VARCHAR(255) NOT NULL,
    
    age_group VARCHAR(50) CHECK (
        age_group IN (
            'NURSERY',          -- Berçário (0-2 anos)
            'PRESCHOOL',        -- Maternal/Jardim (3-5 anos)
            'CHILDREN',         -- Primários (6-8 anos)
            'PRETEENS',         -- Juniores (9-11 anos)
            'TEENS',            -- Adolescentes (12-14 anos)
            'YOUTH',            -- Jovens (15-17 anos)
            'YOUNG_ADULTS',     -- Jovens adultos (18-25 anos)
            'ADULTS',           -- Adultos (26-59 anos)
            'SENIORS',          -- 3ª idade (60+ anos)
            'MIXED'             -- Misto
        )
    ),
    
    description TEXT,
    
    -- Horário regular
    day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday
    start_time TIME,
    end_time TIME,
    
    -- Local
    location VARCHAR(255),
    
    -- Professor principal
    main_teacher_id UUID REFERENCES core.persons(id),
    
    -- Capacidade
    max_students INTEGER,
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_sunday_school_classes_age_group ON schedules.sunday_school_classes(age_group);
CREATE INDEX idx_sunday_school_classes_active ON schedules.sunday_school_classes(is_active);
COMMENT ON TABLE schedules.sunday_school_classes IS 'Turmas da Escola Bíblica Dominical';

-- ============================================================================

-- Tabela: EBD - Alunos
CREATE TABLE schedules.sunday_school_students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    class_id UUID NOT NULL REFERENCES schedules.sunday_school_classes(id) ON DELETE CASCADE,
    person_id UUID NOT NULL REFERENCES core.persons(id) ON DELETE CASCADE,
    
    enrollment_date DATE NOT NULL,
    
    -- Status
    status VARCHAR(30) DEFAULT 'ACTIVE' CHECK (
        status IN ('ACTIVE', 'INACTIVE', 'TRANSFERRED', 'GRADUATED')
    ),
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(class_id, person_id, enrollment_date)
);

CREATE INDEX idx_sunday_school_students_class ON schedules.sunday_school_students(class_id);
CREATE INDEX idx_sunday_school_students_person ON schedules.sunday_school_students(person_id);
CREATE INDEX idx_sunday_school_students_status ON schedules.sunday_school_students(status);
COMMENT ON TABLE schedules.sunday_school_students IS 'Alunos matriculados nas turmas de EBD';

-- ============================================================================

-- Tabela: EBD - Frequência
CREATE TABLE schedules.sunday_school_attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    student_id UUID NOT NULL REFERENCES schedules.sunday_school_students(id) ON DELETE CASCADE,
    
    attendance_date DATE NOT NULL,
    
    was_present BOOLEAN NOT NULL,
    
    -- Observações
    notes TEXT,
    
    -- Auditoria
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(student_id, attendance_date)
);

CREATE INDEX idx_sunday_school_attendance_student ON schedules.sunday_school_attendance(student_id);
CREATE INDEX idx_sunday_school_attendance_date ON schedules.sunday_school_attendance(attendance_date);
COMMENT ON TABLE schedules.sunday_school_attendance IS 'Registro de frequência dos alunos de EBD';

-- ============================================================================
-- Fim da Migration 001
-- ============================================================================

-- Adicionar comentário na auditoria
INSERT INTO audit.audit_log (table_name, operation, new_data)
VALUES ('schema_migrations', 'INSERT', '{"version": "001", "description": "Initial schema creation"}');
```
