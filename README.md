# Church Management System 🏛️

Sistema ERP/CRM para gestão administrativa, pastoral, financeira e operacional de Igreja Presbiteriana.

[Início rápido](docs/guides/QUICKSTART.md) · [Documentação](docs/README.md) · [Especificações e tarefas](specs/README.md)

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Uso](#uso)
- [Arquitetura](#arquitetura)
- [Monitoramento](#monitoramento)
- [Desenvolvimento](#desenvolvimento)

## 🎯 Visão Geral

Sistema desenvolvido seguindo o modelo de governança presbiteriana, com suporte a:

- **Gestão de Membros**: Controle de membresia, famílias e visitantes
- **Governança**: Conselho, Junta Diaconal, registros de atas
- **Eventos**: Gestão separada para igreja e Recanto Presbiteriano
- **Financeiro**: Controle por centros de custo (Igreja, Recanto, Diaconia)
- **Escalas**: Motor unificado para diáconos, EBD e equipe de boas-vindas
- **EBD**: Gerenciamento de turmas, alunos e professores

## 🔧 Requisitos

- Docker >= 20.10
- Docker Compose >= 2.0
- Git
- Make (opcional, mas recomendado)

## 📦 Instalação

### 1. Clone o repositório

```bash
git clone <repository-url>
cd ChurchManagementProject
```

### 2. Configure as variáveis de ambiente

```bash
cp .env .env.local
# Edite .env.local com suas configurações
```

### 3. Inicie os serviços

```bash
# Usando Make (recomendado)
make up

# Ou usando Docker Compose diretamente
docker-compose up -d
```

### 4. Verifique o status dos serviços

```bash
make status
# ou
docker-compose ps
```

## 🚀 Uso

### Serviços Disponíveis

Após iniciar o ambiente, os seguintes serviços estarão disponíveis:

| Serviço                | URL                   | Credenciais                                    |
| ---------------------- | --------------------- | ---------------------------------------------- |
| **PostgreSQL**         | `localhost:5432`      | Valores configurados no `.env` local |
| **Redis**              | `localhost:6379`      | Valor configurado no `.env` local |
| **Adminer** (DB Admin) | http://localhost:8081 | Mesmo do PostgreSQL |
| **Grafana**            | http://localhost:3001 | Valores configurados no `.env` local |
| **Prometheus**         | http://localhost:9090 | Sem autenticação                               |

### Comandos Úteis

```bash
# Iniciar todos os serviços
make up

# Parar todos os serviços
make down

# Ver logs em tempo real
make logs

# Reiniciar serviços
make restart

# Limpar volumes (CUIDADO: apaga todos os dados)
make clean

# Backup do banco de dados
make backup

# Restaurar backup
make restore BACKUP_FILE=backup.sql

# Acessar shell do PostgreSQL
make db-shell

# Acessar shell do Redis
make redis-shell
```

## 🏗️ Arquitetura

### Bounded Contexts

O sistema é organizado em contextos bem definidos:

```
├── core/           # Membresia e cadastros base
├── governance/     # Conselho e órgãos internos
├── finance/        # Gestão financeira
├── events/         # Eventos (Igreja + Recanto)
├── schedules/      # Motor de escalas
└── audit/          # Logs de auditoria
```

### Stack Tecnológica

- **Banco de Dados**: PostgreSQL 16
- **Cache/Sessões**: Redis 7
- **Monitoramento**: Prometheus + Grafana
- **Métricas**: PostgreSQL Exporter + Redis Exporter

Para mais detalhes, consulte [ADR-001](./docs/architecture/adr/ADR-001.md).

## 📊 Monitoramento

### Grafana Dashboards

Acesse http://localhost:3001 e faça login com:

Use as credenciais do Grafana definidas no `.env` local.

Dashboards disponíveis:

- **System Overview**: Status geral dos serviços
- **PostgreSQL Metrics**: Conexões, queries, performance
- **Redis Metrics**: Uso de memória, operações, latência

### Prometheus

Acesse http://localhost:9090 para consultas diretas de métricas.

Exemplos de queries úteis:

```promql
# Conexões ativas no PostgreSQL
pg_stat_database_numbackends{datname="church_management"}

# Uso de memória do Redis
redis_memory_used_bytes

# Taxa de cache hit do PostgreSQL
rate(pg_stat_database_blks_hit[5m]) / (rate(pg_stat_database_blks_hit[5m]) + rate(pg_stat_database_blks_read[5m]))
```

## 🛠️ Desenvolvimento

### Estrutura de Diretórios

```
ChurchManagementProject/
├── docker/                 # Configurações Docker
│   ├── grafana/           # Dashboards e datasources
│   ├── postgres/          # Scripts de inicialização
│   └── prometheus/        # Configuração de scraping
├── src/                   # Código fonte (futuro)
├── uploads/               # Arquivos enviados
├── logs/                  # Logs da aplicação
├── .env                   # Variáveis de ambiente (template)
├── docker-compose.yml     # Definição dos serviços
└── Makefile              # Comandos úteis
```

### Schemas do Banco de Dados

O PostgreSQL está configurado com os seguintes schemas:

- `core` - Dados de pessoas e famílias
- `governance` - Dados de governança eclesiástica
- `finance` - Transações financeiras
- `events` - Eventos da igreja e recanto
- `schedules` - Escalas de serviço
- `audit` - Logs de auditoria (LGPD)

### Auditoria e LGPD

O sistema possui auditoria nativa através da função `audit.log_changes()` que pode ser aplicada em qualquer tabela através de triggers.

Exemplo:

```sql
CREATE TRIGGER audit_trigger
AFTER INSERT OR UPDATE OR DELETE ON core.persons
FOR EACH ROW EXECUTE FUNCTION audit.log_changes();
```

### Extensões do PostgreSQL

- `uuid-ossp`: Geração de UUIDs
- `pg_trgm`: Buscas de texto eficientes
- `unaccent`: Buscas sem acentuação

## 🔒 Segurança

### Boas Práticas

1. **Nunca commite o arquivo .env** com senhas reais
2. Troque as senhas padrão em produção
3. Use HTTPS em produção
4. Configure backup automático
5. Habilite SSL para PostgreSQL em produção
6. Use secrets manager para credenciais sensíveis

### RBAC

O sistema implementa controle de acesso baseado em roles:

- **ADMIN**: Acesso total ao sistema
- **USER**: Acesso limitado conforme permissões

## 📝 Licença

[Definir licença]

## 🤝 Contribuindo

[Definir guidelines de contribuição]

## 📧 Contato

[Definir contatos]
