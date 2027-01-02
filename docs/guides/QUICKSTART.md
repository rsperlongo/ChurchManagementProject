# 🚀 Quick Start Guide

Guia rápido para começar a desenvolver no Church Management System.

## ⚡ Início Rápido (5 minutos)

### 1. Pré-requisitos

Certifique-se de ter instalado:

```bash
# Verificar Docker
docker --version
# Deve retornar: Docker version 20.10.x ou superior

# Verificar Docker Compose
docker-compose --version
# Deve retornar: Docker Compose version 2.x ou superior
```

### 2. Clone e Configure

```bash
# Clone o repositório
git clone <repository-url>
cd ChurchManagementProject

# Copie o arquivo de ambiente
cp .env.example .env

# (Opcional) Edite as senhas no arquivo .env
nano .env
```

### 3. Inicie o Ambiente

```bash
# Usando Make (recomendado)
make up

# OU usando Docker Compose diretamente
docker-compose up -d
```

Aguarde alguns segundos enquanto os containers são iniciados.

### 4. Verifique os Serviços

```bash
make status
```

Você deverá ver algo como:

```
NAME                    IMAGE                                  STATUS
church-adminer         adminer:latest                        Up
church-grafana         grafana/grafana:latest                Up
church-postgres        postgres:16-alpine                    Up (healthy)
church-prometheus      prom/prometheus:latest                Up
church-redis           redis:7-alpine                        Up (healthy)
```

## 🎯 Acessando os Serviços

### Banco de Dados PostgreSQL

```bash
# Via linha de comando
make db-shell

# Via Adminer (interface web)
# Acesse: http://localhost:8081
# Sistema: PostgreSQL
# Servidor: postgres
# Usuário, senha e banco: valores configurados no .env local
# Base: church_management
```

### Redis

```bash
# Via linha de comando
make redis-shell

# Testar conexão
127.0.0.1:6379> PING
PONG
```

### Grafana (Monitoramento)

1. Acesse: http://localhost:3001
2. Login usando as credenciais do Grafana definidas no `.env` local.
3. No menu lateral, vá em **Dashboards**
4. Abra **Church Management - System Overview**

### Prometheus (Métricas)

1. Acesse: http://localhost:9090
2. Clique em **Status** > **Targets** para ver os serviços monitorados
3. Vá em **Graph** para fazer queries

## 📊 Testando o Ambiente

### 1. Testar PostgreSQL

```bash
# Acessar o shell
make db-shell

# Executar queries de teste
SELECT version();
\dn  -- Listar schemas
\dt core.*  -- Listar tabelas do schema core (quando criadas)
```

### 2. Testar Redis

```bash
# Acessar o Redis CLI
make redis-shell

# Testar operações básicas
SET test "Hello Church"
GET test
DEL test
```

### 3. Testar Monitoramento

**Prometheus:**
```bash
# Acessar http://localhost:9090
# No campo de query, digite:
up

# Você verá todos os serviços e seu status (1 = up, 0 = down)
```

**Grafana:**
```bash
# Acessar http://localhost:3001
# Dashboard "System Overview" mostrará:
# - Status do PostgreSQL
# - Status do Redis
# - Conexões ativas
# - Uso de memória
```

## 🛠️ Comandos Essenciais

### Gerenciamento de Serviços

```bash
# Iniciar
make up

# Parar
make down

# Reiniciar
make restart

# Ver logs em tempo real
make logs

# Ver logs de um serviço específico
make logs-postgres
make logs-redis
make logs-grafana
```

### Banco de Dados

```bash
# Criar backup
make backup

# Restaurar backup
make restore BACKUP_FILE=./backups/backup_20240110_120000.sql

# Acessar shell do PostgreSQL
make db-shell

# Ver todas as conexões ativas
make db-shell
# Dentro do psql:
SELECT * FROM pg_stat_activity WHERE datname = 'church_management';
```

### Cache (Redis)

```bash
# Acessar Redis CLI
make redis-shell

# Limpar todo o cache (CUIDADO!)
make redis-flush

# Ver informações do servidor
make redis-shell
# Dentro do redis-cli:
INFO
```

### Limpeza

```bash
# Remover volumes e containers (APAGA TODOS OS DADOS!)
make clean

# Limpar recursos Docker não utilizados
make prune

# Limpar apenas logs
make clean-logs
```

## 📁 Estrutura de Schemas do PostgreSQL

O banco de dados está organizado em schemas:

```sql
-- Schemas disponíveis
core        -- Pessoas, famílias, visitantes
governance  -- Conselho, junta diaconal
finance     -- Transações financeiras
events      -- Eventos da igreja e recanto
schedules   -- Escalas de serviço
audit       -- Logs de auditoria
```

Para criar tabelas em um schema específico:

```sql
-- Exemplo: criar tabela no schema core
CREATE TABLE core.persons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 🔧 Troubleshooting

### Porta já em uso

Se receber erro de porta já em uso:

```bash
# Verificar qual processo está usando a porta
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
lsof -i :3001  # Grafana

# Parar o processo ou mudar a porta no .env
```

### Containers não iniciam

```bash
# Ver logs detalhados
docker-compose logs

# Verificar status
docker-compose ps

# Recriar containers
docker-compose down
docker-compose up -d --force-recreate
```

### Permissões no PostgreSQL

```bash
# Se tiver problemas de permissão, reconectar como superuser
docker-compose exec postgres psql -U church_admin -d church_management

# Dar permissões
GRANT ALL PRIVILEGES ON SCHEMA core TO church_admin;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA core TO church_admin;
```

### Grafana não mostra dados

1. Verifique se Prometheus está coletando métricas:
   - Acesse http://localhost:9090/targets
   - Todos devem estar **UP**

2. Verifique se o datasource está configurado:
   - Grafana > Configuration > Data Sources
   - Prometheus deve estar como **default**

3. Recarregue o dashboard:
   - Dashboard > Settings > JSON Model > Copy
   - Create Dashboard > Import > Cole o JSON

## 🎓 Próximos Passos

1. **Explorar o ADR-001**: Leia [ADR-001.md](../architecture/adr/ADR-001.md) para entender a arquitetura
2. **Modelar o Banco**: Criar o schema detalhado das tabelas
3. **Implementar Backend**: Escolher framework (Node.js, Python, etc)
4. **Implementar Frontend**: Escolher framework (React, Vue, etc)
5. **Configurar CI/CD**: Setup de deploy automatizado

## 📚 Recursos Úteis

- [Docker Documentation](https://docs.docker.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/documentation)
- [Prometheus Documentation](https://prometheus.io/docs/)
- [Grafana Documentation](https://grafana.com/docs/)

## 🆘 Precisa de Ajuda?

```bash
# Ver todos os comandos disponíveis
make help

# Ver informações do sistema
make info

# Ver variáveis de ambiente (sem senhas)
make env
```

---

**Dica**: Adicione este repositório aos favoritos e mantenha o ambiente sempre atualizado com `git pull && make restart`.
