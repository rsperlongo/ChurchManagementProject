-- ============================================================================
-- Church Management System - Seed Data
-- ============================================================================
-- Version: 002
-- Description: Insert sample data for development and testing
-- ============================================================================

BEGIN;

-- ============================================================================
-- FINANCE: Centros de Custo
-- ============================================================================

INSERT INTO finance.cost_centers (code, name, center_type, description, is_active) VALUES
('001', 'Igreja Sede', 'CHURCH_HQ', 'Operações gerais da Igreja Sede', true),
('002', 'Recanto Presbiteriano', 'RECANTO', 'Eventos e operações do Recanto', true),
('003', 'Junta Diaconal', 'DEACON_BOARD', 'Assistência social e apoio aos necessitados', true),
('004', 'Missões', 'MISSION', 'Projetos missionários', true),
('005', 'EBD', 'EDUCATION', 'Escola Bíblica Dominical', true);

-- ============================================================================
-- FINANCE: Categorias
-- ============================================================================

-- Receitas
INSERT INTO finance.categories (code, name, category_type, description, is_active) VALUES
('R001', 'Dízimos', 'INCOME', 'Dízimos dos membros', true),
('R002', 'Ofertas', 'INCOME', 'Ofertas gerais', true),
('R003', 'Ofertas de Missões', 'INCOME', 'Ofertas destinadas a missões', true),
('R004', 'Ofertas de Ação Social', 'INCOME', 'Ofertas para assistência social', true),
('R005', 'Eventos', 'INCOME', 'Receita de eventos e retiros', true);

-- Despesas
INSERT INTO finance.categories (code, name, category_type, description, is_active) VALUES
('D001', 'Salários', 'EXPENSE', 'Salários de pastores e funcionários', true),
('D002', 'Encargos Sociais', 'EXPENSE', 'INSS, FGTS, etc', true),
('D003', 'Água, Luz e Telefone', 'EXPENSE', 'Contas de consumo', true),
('D004', 'Material de Limpeza', 'EXPENSE', 'Produtos de limpeza e higiene', true),
('D005', 'Material de Expediente', 'EXPENSE', 'Papelaria e materiais de escritório', true),
('D006', 'Manutenção Predial', 'EXPENSE', 'Reparos e manutenção', true),
('D007', 'Assistência Social', 'EXPENSE', 'Ajuda a famílias necessitadas', true),
('D008', 'Missões', 'EXPENSE', 'Sustento de missionários e projetos', true);

-- ============================================================================
-- FINANCE: Contas Bancárias
-- ============================================================================

INSERT INTO finance.accounts (name, account_type, bank_name, bank_code, agency, account_number, cost_center_id, initial_balance, initial_balance_date, is_active) VALUES
(
    'Conta Corrente Principal', 
    'BANK_ACCOUNT', 
    'Banco do Brasil', 
    '001', 
    '1234-5', 
    '12345-6',
    (SELECT id FROM finance.cost_centers WHERE code = '001'),
    50000.00,
    '2024-01-01',
    true
),
(
    'Caixa Geral', 
    'CASH', 
    NULL, 
    NULL, 
    NULL, 
    NULL,
    (SELECT id FROM finance.cost_centers WHERE code = '001'),
    5000.00,
    '2024-01-01',
    true
),
(
    'Conta Recanto Presbiteriano', 
    'BANK_ACCOUNT', 
    'Caixa Econômica Federal', 
    '104', 
    '5678-9', 
    '98765-4',
    (SELECT id FROM finance.cost_centers WHERE code = '002'),
    20000.00,
    '2024-01-01',
    true
),
(
    'Fundo Diaconal', 
    'BANK_ACCOUNT', 
    'Banco do Brasil', 
    '001', 
    '1234-5', 
    '11111-1',
    (SELECT id FROM finance.cost_centers WHERE code = '003'),
    15000.00,
    '2024-01-01',
    true
);

-- ============================================================================
-- CORE: Pessoas (Pastores e Líderes)
-- ============================================================================

INSERT INTO core.persons (
    full_name, preferred_name, email, phone, mobile, 
    birth_date, gender, marital_status,
    membership_status, baptism_date, profession_of_faith_date, membership_date,
    address_street, address_number, address_neighborhood, address_city, address_state, address_zipcode,
    data_processing_consent, public_directory
) VALUES
(
    'Pastor João da Silva', 'Pastor João', 'pastor.joao@igreja.com', '(11) 3456-7890', '(11) 98765-4321',
    '1975-05-15', 'MALE', 'MARRIED',
    'COMMUNING', '1980-06-10', '1990-08-20', '1990-09-01',
    'Rua das Flores', '123', 'Centro', 'São Paulo', 'SP', '01234-567',
    true, true
),
(
    'Pastor Carlos Oliveira', 'Pastor Carlos', 'pastor.carlos@igreja.com', '(11) 3456-7891', '(11) 98765-4322',
    '1980-03-22', 'MALE', 'MARRIED',
    'COMMUNING', '1985-04-15', '1995-06-10', '1995-07-01',
    'Av. Paulista', '1000', 'Bela Vista', 'São Paulo', 'SP', '01310-100',
    true, true
),
(
    'Pastor Marcos Santos', 'Pastor Marcos', 'pastor.marcos@igreja.com', '(11) 3456-7892', '(11) 98765-4323',
    '1978-11-30', 'MALE', 'SINGLE',
    'COMMUNING', '1983-12-25', '1993-07-15', '1993-08-01',
    'Rua da Consolação', '456', 'Consolação', 'São Paulo', 'SP', '01301-000',
    true, true
),
(
    'Pastor André Lima', 'Pastor André', 'pastor.andre@igreja.com', '(11) 3456-7893', '(11) 98765-4324',
    '1982-07-18', 'MALE', 'MARRIED',
    'COMMUNING', '1987-08-20', '1997-05-10', '1997-06-01',
    'Rua Augusta', '789', 'Jardins', 'São Paulo', 'SP', '01305-000',
    true, true
),
(
    'Pastor Felipe Costa', 'Pastor Felipe', 'pastor.felipe@igreja.com', '(11) 3456-7894', '(11) 98765-4325',
    '1985-09-05', 'MALE', 'MARRIED',
    'COMMUNING', '1990-10-15', '2000-03-20', '2000-04-01',
    'Alameda Santos', '321', 'Cerqueira César', 'São Paulo', 'SP', '01419-000',
    true, true
),
(
    'Pastor Ricardo Almeida', 'Pastor Ricardo', 'pastor.ricardo@igreja.com', '(11) 3456-7895', '(11) 98765-4326',
    '1983-12-10', 'MALE', 'MARRIED',
    'COMMUNING', '1988-01-05', '1998-11-25', '1998-12-01',
    'Rua Oscar Freire', '654', 'Pinheiros', 'São Paulo', 'SP', '05409-010',
    true, true
);

-- Presbíteros
INSERT INTO core.persons (
    full_name, preferred_name, email, mobile,
    birth_date, gender, marital_status,
    membership_status, baptism_date, profession_of_faith_date, membership_date,
    data_processing_consent, public_directory
) VALUES
('José Martins', 'Presbítero José', 'jose.martins@email.com', '(11) 99876-5432', '1970-04-20', 'MALE', 'MARRIED', 'COMMUNING', '1975-06-15', '1988-09-10', '1988-10-01', true, true),
('Pedro Rodrigues', 'Presbítero Pedro', 'pedro.rodrigues@email.com', '(11) 99876-5433', '1972-08-14', 'MALE', 'MARRIED', 'COMMUNING', '1977-05-20', '1990-07-15', '1990-08-01', true, true),
('Paulo Fernandes', 'Presbítero Paulo', 'paulo.fernandes@email.com', '(11) 99876-5434', '1968-11-25', 'MALE', 'MARRIED', 'COMMUNING', '1973-07-10', '1986-05-20', '1986-06-01', true, true);

-- Diáconos
INSERT INTO core.persons (
    full_name, preferred_name, email, mobile,
    birth_date, gender, marital_status,
    membership_status, baptism_date, profession_of_faith_date, membership_date,
    data_processing_consent, public_directory
) VALUES
('Lucas Pereira', 'Diácono Lucas', 'lucas.pereira@email.com', '(11) 99876-5435', '1985-03-12', 'MALE', 'MARRIED', 'COMMUNING', '1990-04-15', '2003-06-20', '2003-07-01', true, true),
('Mateus Costa', 'Diácono Mateus', 'mateus.costa@email.com', '(11) 99876-5436', '1987-06-08', 'MALE', 'SINGLE', 'COMMUNING', '1992-07-10', '2005-08-15', '2005-09-01', true, true),
('João Souza', 'Diácono João', 'joao.souza@email.com', '(11) 99876-5437', '1983-09-22', 'MALE', 'MARRIED', 'COMMUNING', '1988-10-05', '2001-11-10', '2001-12-01', true, true),
('Tiago Silva', 'Diácono Tiago', 'tiago.silva@email.com', '(11) 99876-5438', '1986-12-30', 'MALE', 'MARRIED', 'COMMUNING', '1991-11-20', '2004-12-25', '2005-01-01', true, true);

-- Membros regulares
INSERT INTO core.persons (
    full_name, email, mobile,
    birth_date, gender, marital_status,
    membership_status, baptism_date, profession_of_faith_date, membership_date,
    data_processing_consent
) VALUES
('Maria Santos', 'maria.santos@email.com', '(11) 99999-0001', '1990-05-15', 'FEMALE', 'SINGLE', 'COMMUNING', '1995-06-20', '2008-07-15', '2008-08-01', true),
('Ana Paula Silva', 'ana.paula@email.com', '(11) 99999-0002', '1992-08-22', 'FEMALE', 'MARRIED', 'COMMUNING', '1997-09-10', '2010-10-20', '2010-11-01', true),
('Carlos Eduardo', 'carlos.eduardo@email.com', '(11) 99999-0003', '1988-11-30', 'MALE', 'MARRIED', 'COMMUNING', '1993-12-15', '2006-11-25', '2006-12-01', true),
('Fernanda Lima', 'fernanda.lima@email.com', '(11) 99999-0004', '1995-02-18', 'FEMALE', 'SINGLE', 'COMMUNING', '2000-03-20', '2013-04-15', '2013-05-01', true),
('Roberto Alves', 'roberto.alves@email.com', '(11) 99999-0005', '1980-07-25', 'MALE', 'DIVORCED', 'COMMUNING', '1985-08-30', '1998-09-10', '1998-10-01', true);

-- Visitantes
INSERT INTO core.persons (
    full_name, email, mobile,
    birth_date, gender, marital_status,
    membership_status,
    data_processing_consent
) VALUES
('Juliana Rodrigues', 'juliana.rodrigues@email.com', '(11) 99999-1001', '1993-04-10', 'FEMALE', 'SINGLE', 'VISITOR', true),
('Marcos Vieira', 'marcos.vieira@email.com', '(11) 99999-1002', '1991-09-15', 'MALE', 'SINGLE', 'VISITOR', true),
('Patricia Costa', 'patricia.costa@email.com', '(11) 99999-1003', '1989-12-20', 'FEMALE', 'MARRIED', 'VISITOR', true);

-- ============================================================================
-- GOVERNANCE: Cargos Eclesiásticos
-- ============================================================================

-- Pastor Titular
INSERT INTO governance.ecclesiastical_roles (person_id, role_type, start_date, ordination_date, is_active)
SELECT id, 'SENIOR_PASTOR', '2015-01-01', '2000-06-15', true
FROM core.persons WHERE full_name = 'Pastor João da Silva';

-- Pastores Auxiliares
INSERT INTO governance.ecclesiastical_roles (person_id, role_type, start_date, ordination_date, is_active)
SELECT id, 'ASSISTANT_PASTOR', '2018-03-01', '2010-08-20', true
FROM core.persons WHERE full_name IN ('Pastor Carlos Oliveira', 'Pastor Marcos Santos', 'Pastor André Lima', 'Pastor Felipe Costa', 'Pastor Ricardo Almeida');

-- Presbíteros
INSERT INTO governance.ecclesiastical_roles (person_id, role_type, start_date, ordination_date, end_date, is_active)
SELECT id, 'ELDER', '2020-01-01', '2019-12-15', '2024-12-31', true
FROM core.persons WHERE full_name IN ('José Martins', 'Pedro Rodrigues', 'Paulo Fernandes');

-- Diáconos
INSERT INTO governance.ecclesiastical_roles (person_id, role_type, start_date, ordination_date, end_date, is_active)
SELECT id, 'DEACON', '2021-01-01', '2020-12-20', '2025-12-31', true
FROM core.persons WHERE full_name IN ('Lucas Pereira', 'Mateus Costa', 'João Souza', 'Tiago Silva');

-- ============================================================================
-- GOVERNANCE: Conselhos
-- ============================================================================

INSERT INTO governance.councils (name, council_type, description) VALUES
('Conselho da Igreja', 'CHURCH_COUNCIL', 'Conselho formado por pastores e presbíteros'),
('Junta Diaconal', 'DEACON_BOARD', 'Junta formada pelos diáconos');

-- ============================================================================
-- SCHEDULES: Departamentos
-- ============================================================================

INSERT INTO schedules.departments (code, name, department_type, description, leader_id, is_active)
SELECT 'DIAC', 'Diaconia', 'DEACON_BOARD', 'Serviço de diáconos', id, true
FROM core.persons WHERE full_name = 'Lucas Pereira'
LIMIT 1;

INSERT INTO schedules.departments (code, name, department_type, description, leader_id, is_active)
SELECT 'EBD', 'Escola Bíblica Dominical', 'SUNDAY_SCHOOL', 'Ensino dominical', id, true
FROM core.persons WHERE full_name = 'Pastor Carlos Oliveira'
LIMIT 1;

INSERT INTO schedules.departments (code, name, department_type, description, leader_id, is_active)
SELECT 'BVIND', 'Equipe de Boas-Vindas', 'WELCOME_TEAM', 'Recepção de visitantes', id, true
FROM core.persons WHERE full_name = 'Maria Santos'
LIMIT 1;

INSERT INTO schedules.departments (code, name, department_type, description, is_active) VALUES
('LOUV', 'Ministério de Louvor', 'WORSHIP', 'Equipe de louvor e adoração', true),
('MULT', 'Multimídia', 'MULTIMEDIA', 'Som, imagem e transmissão', true);

-- ============================================================================
-- SCHEDULES: Turmas de EBD
-- ============================================================================

INSERT INTO schedules.sunday_school_classes (name, age_group, description, day_of_week, start_time, end_time, location, main_teacher_id, max_students, is_active)
SELECT 
    'Berçário', 'NURSERY', 'Crianças de 0 a 2 anos', 0, '09:00', '10:00', 'Sala 1',
    id, 10, true
FROM core.persons WHERE full_name = 'Ana Paula Silva'
LIMIT 1;

INSERT INTO schedules.sunday_school_classes (name, age_group, description, day_of_week, start_time, end_time, location, main_teacher_id, max_students, is_active)
SELECT 
    'Jardim', 'PRESCHOOL', 'Crianças de 3 a 5 anos', 0, '09:00', '10:00', 'Sala 2',
    id, 15, true
FROM core.persons WHERE full_name = 'Fernanda Lima'
LIMIT 1;

INSERT INTO schedules.sunday_school_classes (name, age_group, description, day_of_week, start_time, end_time, location, main_teacher_id, max_students, is_active)
SELECT 
    'Primários', 'CHILDREN', 'Crianças de 6 a 8 anos', 0, '09:00', '10:00', 'Sala 3',
    id, 20, true
FROM core.persons WHERE full_name = 'Carlos Eduardo'
LIMIT 1;

INSERT INTO schedules.sunday_school_classes (name, age_group, description, day_of_week, start_time, end_time, location, max_students, is_active) VALUES
('Juniores', 'PRETEENS', 'Crianças de 9 a 11 anos', 0, '09:00', '10:00', 'Sala 4', 20, true),
('Adolescentes', 'TEENS', 'Adolescentes de 12 a 14 anos', 0, '09:00', '10:00', 'Sala 5', 25, true),
('Jovens', 'YOUTH', 'Jovens de 15 a 17 anos', 0, '09:00', '10:00', 'Sala 6', 30, true),
('Adultos', 'ADULTS', 'Adultos em geral', 0, '09:00', '10:00', 'Salão Principal', 50, true);

-- ============================================================================
-- EVENTS: Evento de exemplo no Recanto
-- ============================================================================

INSERT INTO events.events (
    event_scope, name, description, event_type,
    start_date, end_date, start_time, end_time,
    location, max_participants, requires_registration, registration_deadline,
    has_fee, fee_amount, cost_center_id, organizer_id,
    status, is_public
)
SELECT 
    'RECANTO', 
    'Retiro de Carnaval 2024', 
    'Retiro espiritual durante o feriado de carnaval',
    'RETREAT',
    '2024-02-10', '2024-02-13', '14:00', '12:00',
    'Recanto Presbiteriano - Itapevi/SP',
    100,
    true,
    '2024-02-05',
    true,
    250.00,
    cc.id,
    p.id,
    'SCHEDULED',
    true
FROM finance.cost_centers cc
CROSS JOIN core.persons p
WHERE cc.code = '002' AND p.full_name = 'Pastor Marcos Santos'
LIMIT 1;

COMMIT;

-- ============================================================================
-- Registrar seed no audit log
-- ============================================================================
INSERT INTO audit.audit_log (table_name, operation, new_data)
VALUES ('schema_migrations', 'INSERT', '{"version": "002", "description": "Seed data for development"}');
