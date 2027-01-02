# ✅ Setup Checklist

Checklist completo para garantir que o ambiente está configurado corretamente.

## 📋 Pré-requisitos

- [ ] Docker instalado (versão 20.10+)
- [ ] Docker Compose instalado (versão 2.0+)
- [ ] Git instalado
- [ ] 2GB+ de espaço em disco disponível
- [ ] Portas disponíveis: 5432, 6379, 3001, 8081, 9090, 9121, 9187

## 🔧 Configuração Inicial

- [ ] Repositório clonado
- [ ] Arquivo `.env` criado a partir de `.env.example`
- [ ] Senhas alteradas no arquivo `.env`
- [ ] Diretórios criados: `backups/`, `logs/`, `uploads/`, `scripts/`

## 🐳 Serviços Docker

### Inicialização

- [ ] Comando `make up` ou `docker-compose up -d` executado
- [ ] Todos os containers iniciados (verificar com `make status`)
- [ ] Containers com status "healthy" para postgres e redis

### PostgreSQL

- [ ] Container `church-postgres` rodando
- [ ] Porta 5432 acessível
- [ ] Database `church_management` criado
- [ ] Schemas criados: `core`, `governance`, `finance`, `events`, `schedules`, `audit`
- [ ] Extensões habilitadas: `uuid-ossp`, `pg_trgm`, `unaccent`
- [ ] Conexão via Adminer funcionando (http://localhost:8081)
- [ ] Conexão via CLI funcionando (`make db-shell`)

### Redis

- [ ] Container `church-redis` rodando
- [ ] Porta 6379 acessível
- [ ] Autenticação com senha funcionando
- [ ] Conexão via CLI funcionando (`make redis-shell`)
- [ ] Comando PING retorna PONG

### Prometheus

- [ ] Container `church-prometheus` rodando
- [ ] Interface acessível (http://localhost:9090)
- [ ] Targets configurados e UP:
  - [ ] PostgreSQL Exporter
  - [ ] Redis Exporter
  - [ ] Prometheus (self)

### Grafana

- [ ] Container `church-grafana` rodando
- [ ] Interface acessível (http://localhost:3001)
- [ ] Login do Grafana funcionando com credenciais definidas no `.env` local
- [ ] Datasource Prometheus configurado
- [ ] Datasource PostgreSQL configurado
- [ ] Dashboard "System Overview" carregado

### Exporters

- [ ] PostgreSQL Exporter rodando (porta 9187)
- [ ] Redis Exporter rodando (porta 9121)
- [ ] Métricas sendo coletadas pelo Prometheus

## 📊 Validação de Dados

### PostgreSQL

```bash
# Executar queries de teste
make db-shell
```

Dentro do psql, executar:

- [ ] `SELECT version();` - Retorna versão do PostgreSQL 16.x
- [ ] `\dn` - Lista schemas: core, governance, finance, events, schedules, audit
- [ ] `\dx` - Lista extensões instaladas
- [ ] `SELECT * FROM audit.audit_log LIMIT 1;` - Tabela de auditoria existe

### Redis

```bash
# Executar comandos de teste
make redis-shell
```

Dentro do redis-cli:

- [ ] `PING` - Retorna PONG
- [ ] `SET test "Hello"` - Retorna OK
- [ ] `GET test` - Retorna "Hello"
- [ ] `DEL test` - Remove chave
- [ ] `INFO` - Mostra informações do servidor

### Prometheus

Acesse http://localhost:9090/targets

- [ ] Target `postgresql` com status UP
- [ ] Target `redis` com status UP
- [ ] Target `prometheus` com status UP

Execute queries:

- [ ] `up` - Mostra status de todos os targets (valor 1 = UP)
- [ ] `pg_up` - PostgreSQL está UP
- [ ] `redis_up` - Redis está UP

### Grafana

Acesse http://localhost:3001

- [ ] Dashboard "System Overview" mostra dados
- [ ] PostgreSQL Status = 1
- [ ] Redis Status = 1
- [ ] Gráfico de conexões do PostgreSQL funcionando
- [ ] Gráfico de memória do Redis funcionando

## 🔄 Funcionalidades Operacionais

### Backup

- [ ] Script `scripts/backup.sh` tem permissão de execução
- [ ] Comando `make backup` funciona
- [ ] Backup criado em `backups/postgres_*.sql.gz`
- [ ] Backup do Redis criado (opcional)
- [ ] Backup de uploads criado (se houver arquivos)

### Restauração

- [ ] Comando `make restore BACKUP_FILE=...` funciona (testar com backup de teste)
- [ ] Dados restaurados corretamente

### Logs

- [ ] Comando `make logs` mostra logs de todos os serviços
- [ ] Comando `make logs-postgres` mostra logs do PostgreSQL
- [ ] Comando `make logs-redis` mostra logs do Redis
- [ ] Comando `make logs-grafana` mostra logs do Grafana

### Limpeza

- [ ] Comando `make down` para todos os serviços
- [ ] Comando `make restart` reinicia serviços corretamente
- [ ] Comando `make clean` remove volumes (TESTE COM CUIDADO!)

## 🔐 Segurança

- [ ] Arquivo `.env` não está versionado no Git
- [ ] Senhas alteradas dos valores padrão
- [ ] Arquivo `.gitignore` configurado corretamente
- [ ] Diretório `backups/` não é versionado
- [ ] Diretório `uploads/` não é versionado
- [ ] Diretório `logs/` não é versionado

## 📝 Documentação

- [ ] `README.md` lido
- [ ] `docs/guides/QUICKSTART.md` seguido
- [ ] `docs/architecture/adr/ADR-001.md` revisado (entender arquitetura)
- [ ] `docs/guides/BACKUP.md` lido (procedimentos de backup)
- [ ] `docs/architecture/PROJECT_STRUCTURE.md` revisado (estrutura do projeto)

## 🧪 Testes de Integração

### Teste Completo de Ciclo

```bash
# 1. Parar serviços
make down

# 2. Limpar volumes (CUIDADO: apaga dados!)
docker volume rm church-postgres-data church-redis-data || true

# 3. Iniciar novamente
make up

# 4. Aguardar serviços ficarem saudáveis (30-60 segundos)
sleep 30

# 5. Verificar status
make status

# 6. Criar dado de teste
make db-shell
# Dentro do psql:
CREATE TABLE core.test (id SERIAL PRIMARY KEY, name VARCHAR(50));
INSERT INTO core.test (name) VALUES ('Test Church');
SELECT * FROM core.test;
\q

# 7. Criar backup
make backup

# 8. Verificar backup criado
ls -lh backups/

# 9. Remover dado
make db-shell
# Dentro do psql:
DROP TABLE core.test;
\q

# 10. Restaurar backup
make restore BACKUP_FILE=backups/postgres_<timestamp>.sql.gz

# 11. Verificar dado restaurado
make db-shell
# Dentro do psql:
SELECT * FROM core.test;
\q
```

Resultado esperado:
- [ ] Tabela `core.test` foi restaurada com sucesso
- [ ] Dados estão presentes após restauração

## 🚀 Performance

### PostgreSQL

Executar no psql:

```sql
-- Verificar configurações de performance
SHOW shared_buffers;          -- Deve ser ~256MB
SHOW effective_cache_size;    -- Deve ser ~1GB
SHOW work_mem;                -- Deve ser ~4MB
```

- [ ] Configurações de performance aplicadas

### Redis

Executar no redis-cli:

```
INFO memory
```

- [ ] Memória alocada visível
- [ ] No memory fragmentation issues

## 🌐 Acesso Remoto (Opcional)

Se precisar acessar de outra máquina:

- [ ] Firewall configurado para permitir portas necessárias
- [ ] PostgreSQL configurado para aceitar conexões remotas
- [ ] Redis configurado para aceitar conexões remotas
- [ ] Usar senhas fortes em produção

## 📱 Monitoramento

### Alertas (Futuro)

- [ ] Configurar alertas no Prometheus
- [ ] Configurar notificações no Grafana
- [ ] Testar alertas de disco cheio
- [ ] Testar alertas de serviço down

### Métricas Customizadas (Futuro)

- [ ] Implementar endpoint `/metrics` na aplicação
- [ ] Configurar Prometheus para coletar métricas da aplicação
- [ ] Criar dashboards customizados no Grafana

## ✅ Validação Final

Execute todos os comandos abaixo e verifique se não há erros:

```bash
# Status geral
make status

# Testar todos os shells
make db-shell -c '\q'
make redis-shell -c 'QUIT'

# Criar backup
make backup

# Ver logs (Ctrl+C para sair)
make logs | head -50

# Informações do sistema
make info

# Abrir interfaces web
make grafana-open
make prometheus-open
make adminer-open
```

## 🎉 Conclusão

Se todos os itens acima estão marcados, seu ambiente está **100% configurado e pronto para desenvolvimento**!

### Próximos Passos:

1. **Modelagem Detalhada**: Criar script de migration com todas as tabelas
2. **Backend**: Escolher e implementar framework
3. **Frontend**: Escolher e implementar framework
4. **Testes**: Configurar suite de testes
5. **CI/CD**: Configurar pipeline de deploy

---

**Data de Verificação**: _________________  
**Verificado por**: _________________  
**Ambiente**: Local / Desenvolvimento / Produção
