# 📂 Estrutura do Projeto

Documentação da estrutura de diretórios e organização do Church Management System.

## 🗂️ Estrutura de Diretórios

```
ChurchManagementProject/
├── .env                        # Variáveis de ambiente (não versionado)
├── .env.example                # Template de variáveis de ambiente
├── .gitignore                  # Arquivos ignorados pelo Git
├── docker-compose.yml          # Orquestração de containers Docker
├── Makefile                    # Comandos úteis automatizados
├── README.md                   # Documentação principal
├── docs/                       # Arquitetura, guias e relatórios
├── specs/                      # Especificações, planos e tarefas
│
├── backups/                    # Backups do banco de dados
│   └── .gitkeep
│
├── docker/                     # Configurações Docker
│   ├── grafana/
│   │   ├── dashboards/        # Dashboards do Grafana
│   │   │   └── system-overview.json
│   │   └── provisioning/
│   │       ├── dashboards/
│   │       │   └── dashboards.yml
│   │       └── datasources/
│   │           └── datasources.yml
│   ├── postgres/
│   │   └── init.sql           # Script de inicialização do PostgreSQL
│   └── prometheus/
│       └── prometheus.yml     # Configuração do Prometheus
│
├── logs/                       # Logs da aplicação
│   └── .gitkeep
│
├── scripts/                    # Scripts utilitários
│   └── backup.sh              # Script de backup automatizado
│
└── uploads/                    # Arquivos enviados pelos usuários
    └── .gitkeep

# Estrutura futura (quando implementado):
├── src/                        # Código fonte da aplicação
│   ├── api/                   # Backend (REST API)
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── models/
│   │   ├── middlewares/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── config/
│   │
│   ├── web/                   # Frontend (interface web)
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   └── assets/
│   │
│   └── shared/                # Código compartilhado
│       ├── types/
│       ├── constants/
│       └── utils/
│
├── tests/                      # Testes automatizados
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── docs/                       # Documentação adicional
│   ├── api/                   # Documentação da API
│   ├── architecture/          # Diagramas e ADRs
│   └── user-guide/            # Guia do usuário
│
└── migrations/                 # Migrações de banco de dados
    └── versions/
```

## 📄 Descrição dos Arquivos Principais

### Arquivos de Configuração

| Arquivo | Propósito |
|---------|-----------|
| `.env` | Variáveis de ambiente (senhas, configurações) - **NÃO VERSIONAR** |
| `.env.example` | Template das variáveis de ambiente - versionado no Git |
| `docker-compose.yml` | Define todos os serviços Docker (PostgreSQL, Redis, etc) |
| `Makefile` | Comandos úteis para desenvolvimento (`make up`, `make backup`, etc) |
| `.gitignore` | Lista de arquivos/pastas ignorados pelo Git |

### Documentação

| Arquivo | Propósito |
|---------|-----------|
| `README.md` | Documentação principal do projeto |
| `docs/guides/QUICKSTART.md` | Guia de início rápido (5 minutos para começar) |
| `docs/guides/BACKUP.md` | Estratégias e procedimentos de backup |
| `docs/architecture/PROJECT_STRUCTURE.md` | Estrutura de diretórios (este arquivo) |
| `docs/architecture/adr/ADR-001.md` | Decisões arquiteturais |

### Scripts

| Script | Propósito |
|--------|-----------|
| `scripts/backup.sh` | Backup automatizado de PostgreSQL, Redis e uploads |

## 🗄️ Schemas do Banco de Dados

O PostgreSQL está organizado em schemas lógicos:

```
church_management (database)
├── core          -- Pessoas, famílias, visitantes
├── governance    -- Conselho, junta diaconal, atas
├── finance       -- Transações financeiras, centros de custo
├── events        -- Eventos da igreja e recanto
├── schedules     -- Escalas de serviço
├── audit         -- Logs de auditoria (LGPD)
└── public        -- Schema padrão (configurações gerais)
```

## 🐳 Containers Docker

| Container | Imagem | Porta | Propósito |
|-----------|--------|-------|-----------|
| `church-postgres` | `postgres:16-alpine` | 5432 | Banco de dados principal |
| `church-redis` | `redis:7-alpine` | 6379 | Cache e sessões |
| `church-prometheus` | `prom/prometheus:latest` | 9090 | Coleta de métricas |
| `church-grafana` | `grafana/grafana:latest` | 3001 | Visualização de métricas |
| `church-postgres-exporter` | `prometheuscommunity/postgres-exporter` | 9187 | Métricas do PostgreSQL |
| `church-redis-exporter` | `oliver006/redis_exporter` | 9121 | Métricas do Redis |
| `church-adminer` | `adminer:latest` | 8081 | Interface web para DB |

## 📊 Volumes Docker

| Volume | Propósito |
|--------|-----------|
| `church-postgres-data` | Dados persistentes do PostgreSQL |
| `church-redis-data` | Dados persistentes do Redis |
| `church-prometheus-data` | Dados de métricas do Prometheus |
| `church-grafana-data` | Configurações e dashboards do Grafana |

## 🌐 Network

| Network | Driver | Propósito |
|---------|--------|-----------|
| `church-management-network` | bridge | Comunicação entre containers |

## 📁 Diretórios Importantes

### `/backups`
- **Propósito**: Armazena backups do banco de dados
- **Retenção**: 30 dias por padrão (configurável)
- **Formato**: `postgres_YYYYMMDD_HHMMSS.sql.gz`
- **Versionado**: NÃO (via `.gitignore`)

### `/docker`
- **Propósito**: Configurações de containers Docker
- **Versionado**: SIM
- **Subdiretórios**:
  - `grafana/`: Dashboards e datasources
  - `postgres/`: Scripts de inicialização
  - `prometheus/`: Configuração de scraping

### `/logs`
- **Propósito**: Logs da aplicação
- **Formato**: JSON ou texto
- **Versionado**: NÃO (via `.gitignore`)

### `/scripts`
- **Propósito**: Scripts utilitários e automação
- **Versionado**: SIM
- **Scripts atuais**:
  - `backup.sh`: Backup automatizado

### `/uploads`
- **Propósito**: Arquivos enviados pelos usuários
- **Tipos**: Imagens, PDFs, documentos
- **Versionado**: NÃO (via `.gitignore`)
- **Max Size**: 10MB por arquivo (configurável)

## 🔐 Segurança

### Arquivos Sensíveis (NÃO versionados)

- `.env` - Contém senhas e secrets
- `backups/` - Pode conter dados sensíveis
- `uploads/` - Arquivos dos usuários
- `logs/` - Pode conter informações sensíveis

### Arquivos Versionados (Seguros)

- `.env.example` - Template SEM senhas
- `docker-compose.yml` - Referencia variáveis do .env
- Todos os arquivos `.md` de documentação
- Scripts em `/scripts`

## 📝 Convenções

### Nomenclatura de Arquivos

- **Markdown**: Consulte specs/README.md para funcionalidades e docs/README.md para referências (`README.md`, `docs/guides/QUICKSTART.md`)
- **Configuração**: lowercase com hífen (`docker-compose.yml`)
- **Scripts**: lowercase com underscores (`backup.sh`)

### Nomenclatura de Schemas

- **lowercase** com underscores
- Exemplos: `core`, `governance`, `finance`

### Nomenclatura de Tabelas

- **lowercase** com underscores
- Plural para coleções: `persons`, `events`
- Singular para relações: `person_household`

### Nomenclatura de Containers

- Padrão: `church-{service}`
- Exemplos: `church-postgres`, `church-redis`

### Nomenclatura de Volumes

- Padrão: `church-{service}-data`
- Exemplos: `church-postgres-data`

## 🔄 Fluxo de Trabalho

### 1. Desenvolvimento Local

```bash
# 1. Clonar repositório
git clone <repo-url>
cd ChurchManagementProject

# 2. Configurar ambiente
cp .env.example .env
nano .env  # Ajustar configurações

# 3. Iniciar serviços
make up

# 4. Verificar status
make status

# 5. Desenvolver...

# 6. Parar serviços
make down
```

### 2. Backup Regular

```bash
# Manual
make backup

# Automático (via cron)
# Ver docs/guides/BACKUP.md para configuração
```

### 3. Deploy

```bash
# Em produção, usar .env específico
cp .env.example .env.production

# Ajustar senhas e configurações
nano .env.production

# Usar arquivo específico
docker-compose --env-file .env.production up -d
```

## 📚 Próximos Passos

A estrutura atual suporta a infraestrutura. Os próximos passos incluem:

1. **Backend**: Implementar API REST
   - Escolher framework (Node.js/Express, Python/FastAPI, etc)
   - Implementar camadas (controllers, services, repositories)
   - Criar endpoints conforme ADR-001

2. **Frontend**: Implementar interface web
   - Escolher framework (React, Vue, Next.js, etc)
   - Criar componentes reutilizáveis
   - Implementar dashboards

3. **Testes**: Configurar suite de testes
   - Unit tests
   - Integration tests
   - E2E tests

4. **CI/CD**: Configurar pipeline
   - GitHub Actions / GitLab CI
   - Deploy automatizado
   - Testes automatizados

5. **Documentação API**: 
   - Swagger/OpenAPI
   - Postman Collection

## 🔧 Manutenção

### Adicionar Novo Serviço Docker

1. Editar `docker-compose.yml`
2. Adicionar configurações em `/docker/{service}/`
3. Atualizar `.env.example` se necessário
4. Documentar no README.md

### Adicionar Novo Schema no PostgreSQL

1. Adicionar CREATE SCHEMA em `docker/postgres/init.sql`
2. Documentar em ADR ou migrations
3. Atualizar este documento

### Adicionar Novo Dashboard Grafana

1. Criar JSON em `docker/grafana/dashboards/`
2. Será carregado automaticamente no próximo restart

## 🆘 Troubleshooting

### Estrutura de diretórios incompleta

```bash
# Recriar estrutura
make structure  # (criar este comando no Makefile)

# Ou manualmente
mkdir -p backups logs scripts uploads
touch backups/.gitkeep logs/.gitkeep uploads/.gitkeep
```

### Permissões incorretas

```bash
# Scripts executáveis
chmod +x scripts/*.sh

# Diretórios graváveis
chmod 755 backups/ logs/ uploads/
```

---

**Última atualização**: Janeiro 2024  
**Versão**: 1.0
