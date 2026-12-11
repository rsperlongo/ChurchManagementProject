# 💾 Backup e Recuperação

Guia completo de backup e recuperação de dados do Church Management System.

## 📋 Visão Geral

Este documento descreve as estratégias e procedimentos para:
- Backup do banco de dados PostgreSQL
- Backup do cache Redis (se necessário)
- Backup de arquivos enviados (uploads)
- Recuperação de desastres
- Automação de backups

## 🗄️ Backup do PostgreSQL

### Backup Manual

```bash
# Backup completo usando Make
make backup

# Backup será salvo em: ./backups/backup_YYYYMMDD_HHMMSS.sql
```

Ou usando comandos diretos:

```bash
# Backup completo
docker-compose exec -T postgres pg_dump -U church_admin -d church_management > backup.sql

# Backup apenas do schema (sem dados)
docker-compose exec -T postgres pg_dump -U church_admin -d church_management --schema-only > schema.sql

# Backup apenas dos dados
docker-compose exec -T postgres pg_dump -U church_admin -d church_management --data-only > data.sql

# Backup de um schema específico
docker-compose exec -T postgres pg_dump -U church_admin -d church_management -n core > core_backup.sql

# Backup em formato customizado (comprimido)
docker-compose exec -T postgres pg_dump -U church_admin -d church_management -Fc > backup.dump
```

### Restauração

```bash
# Restaurar usando Make
make restore BACKUP_FILE=./backups/backup_20240110_120000.sql

# Restaurar diretamente
cat backup.sql | docker-compose exec -T postgres psql -U church_admin -d church_management

# Restaurar de arquivo .dump
docker-compose exec -T postgres pg_restore -U church_admin -d church_management -c backup.dump
```

### Backup de Schemas Específicos

```bash
# Backup do schema de finanças
docker-compose exec -T postgres pg_dump -U church_admin -d church_management -n finance > finance_backup.sql

# Backup do schema de auditoria
docker-compose exec -T postgres pg_dump -U church_admin -d church_management -n audit > audit_backup.sql

# Backup de múltiplos schemas
docker-compose exec -T postgres pg_dump -U church_admin -d church_management \
  -n core -n governance -n finance > essential_data.sql
```

## 🔴 Backup do Redis

O Redis é usado principalmente para cache e sessões temporárias, mas pode ser útil fazer backup.

```bash
# Forçar salvamento em disco
docker-compose exec redis redis-cli -a redis_secure_password_2024 BGSAVE

# Copiar arquivo RDB
docker-compose exec redis cat /data/dump.rdb > redis_backup.rdb

# Restaurar (parar Redis, substituir arquivo, reiniciar)
docker-compose stop redis
docker cp redis_backup.rdb church-redis:/data/dump.rdb
docker-compose start redis
```

## 📁 Backup de Arquivos (Uploads)

```bash
# Backup de todos os uploads
tar -czf uploads_backup_$(date +%Y%m%d).tar.gz uploads/

# Restaurar uploads
tar -xzf uploads_backup_20240110.tar.gz

# Usando rsync (incremental)
rsync -avz --progress uploads/ backup_destination/uploads/
```

## 🤖 Automação de Backups

### Script de Backup Automatizado

Crie o arquivo `scripts/backup.sh`:

```bash
#!/bin/bash

# Church Management System - Automated Backup Script
# Usage: ./scripts/backup.sh

set -e

BACKUP_DIR="./backups"
UPLOAD_DIR="./uploads"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=30

# Criar diretório de backup
mkdir -p "$BACKUP_DIR"

echo "=== Starting backup at $(date) ==="

# 1. Backup do PostgreSQL
echo "Backing up PostgreSQL..."
docker-compose exec -T postgres pg_dump -U church_admin -d church_management | \
  gzip > "$BACKUP_DIR/postgres_$DATE.sql.gz"

# 2. Backup do Redis
echo "Backing up Redis..."
docker-compose exec redis redis-cli -a redis_secure_password_2024 BGSAVE
sleep 2
docker-compose exec redis cat /data/dump.rdb > "$BACKUP_DIR/redis_$DATE.rdb"

# 3. Backup de uploads
echo "Backing up uploads..."
tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" "$UPLOAD_DIR"

# 4. Remover backups antigos
echo "Cleaning old backups (older than $RETENTION_DAYS days)..."
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -name "*.rdb" -mtime +$RETENTION_DAYS -delete
find "$BACKUP_DIR" -name "*.tar.gz" -mtime +$RETENTION_DAYS -delete

# 5. Verificar integridade
echo "Verifying backup integrity..."
if [ -f "$BACKUP_DIR/postgres_$DATE.sql.gz" ] && \
   [ -f "$BACKUP_DIR/redis_$DATE.rdb" ] && \
   [ -f "$BACKUP_DIR/uploads_$DATE.tar.gz" ]; then
    echo "✓ All backups completed successfully!"
else
    echo "✗ Backup failed! Check logs."
    exit 1
fi

echo "=== Backup completed at $(date) ==="
echo "Backup files:"
ls -lh "$BACKUP_DIR"/*_$DATE.*
```

Tornar o script executável:

```bash
chmod +x scripts/backup.sh
```

### Cron Job (Linux/Mac)

```bash
# Editar crontab
crontab -e

# Adicionar linha para backup diário às 2h da manhã
0 2 * * * cd /path/to/ChurchManagementProject && ./scripts/backup.sh >> logs/backup.log 2>&1

# Backup a cada 6 horas
0 */6 * * * cd /path/to/ChurchManagementProject && ./scripts/backup.sh >> logs/backup.log 2>&1
```

### Systemd Timer (Linux alternativo)

Crie `/etc/systemd/system/church-backup.service`:

```ini
[Unit]
Description=Church Management System Backup
After=docker.service

[Service]
Type=oneshot
User=your-user
WorkingDirectory=/path/to/ChurchManagementProject
ExecStart=/path/to/ChurchManagementProject/scripts/backup.sh
```

Crie `/etc/systemd/system/church-backup.timer`:

```ini
[Unit]
Description=Church Management System Backup Timer
Requires=church-backup.service

[Timer]
OnCalendar=daily
OnCalendar=02:00
Persistent=true

[Install]
WantedBy=timers.target
```

Ativar:

```bash
sudo systemctl daemon-reload
sudo systemctl enable church-backup.timer
sudo systemctl start church-backup.timer
```

## ☁️ Backup em Nuvem

### AWS S3

```bash
# Instalar AWS CLI
# https://aws.amazon.com/cli/

# Configurar credenciais
aws configure

# Sincronizar backups para S3
aws s3 sync ./backups/ s3://seu-bucket/church-backups/ --delete

# Adicionar ao script de backup
echo "Uploading to S3..."
aws s3 sync "$BACKUP_DIR" s3://seu-bucket/church-backups/ --storage-class STANDARD_IA
```

### Google Cloud Storage

```bash
# Instalar gcloud CLI
# https://cloud.google.com/sdk/docs/install

# Autenticar
gcloud auth login

# Sincronizar
gsutil -m rsync -r ./backups/ gs://seu-bucket/church-backups/
```

### Dropbox / OneDrive

Use ferramentas como `rclone`:

```bash
# Instalar rclone
curl https://rclone.org/install.sh | sudo bash

# Configurar
rclone config

# Sincronizar
rclone sync ./backups/ dropbox:church-backups/
```

## 🔄 Recuperação de Desastres

### Recuperação Completa

```bash
# 1. Parar serviços
make down

# 2. Limpar volumes antigos (CUIDADO!)
docker volume rm church-postgres-data church-redis-data

# 3. Iniciar serviços novamente
make up

# 4. Aguardar serviços ficarem saudáveis
docker-compose ps

# 5. Restaurar PostgreSQL
gunzip < backups/postgres_20240110_020000.sql.gz | \
  docker-compose exec -T postgres psql -U church_admin -d church_management

# 6. Restaurar Redis (se necessário)
docker-compose stop redis
docker cp backups/redis_20240110_020000.rdb church-redis:/data/dump.rdb
docker-compose start redis

# 7. Restaurar uploads
tar -xzf backups/uploads_20240110_020000.tar.gz

# 8. Verificar
make status
```

### Recuperação Parcial (Tabelas Específicas)

```bash
# Restaurar apenas uma tabela
pg_restore -U church_admin -d church_management -t core.persons backup.dump

# Restaurar apenas dados (sem estrutura)
pg_restore -U church_admin -d church_management --data-only backup.dump
```

## 📊 Monitoramento de Backups

### Verificar Tamanho dos Backups

```bash
# Tamanho total
du -sh backups/

# Listar por arquivo
ls -lh backups/ | sort -k5 -h
```

### Teste de Integridade

```bash
# Testar se o backup SQL é válido
gunzip < backups/postgres_20240110_020000.sql.gz | head -100

# Verificar se não está corrompido
gunzip -t backups/postgres_20240110_020000.sql.gz && echo "OK" || echo "CORRUPTED"

# Testar restauração em banco temporário
docker-compose exec postgres createdb -U church_admin test_restore
gunzip < backups/latest.sql.gz | \
  docker-compose exec -T postgres psql -U church_admin -d test_restore
docker-compose exec postgres dropdb -U church_admin test_restore
```

## 📝 Checklist de Backup

- [ ] Backup do PostgreSQL está sendo feito diariamente
- [ ] Backups estão sendo armazenados fora do servidor (S3, GCS, etc)
- [ ] Retenção de backups configurada (manter últimos 30 dias)
- [ ] Backup de uploads está sendo feito
- [ ] Teste de restauração foi feito pelo menos uma vez
- [ ] Scripts de backup estão versionados no git
- [ ] Logs de backup estão sendo monitorados
- [ ] Acesso aos backups é restrito e auditado
- [ ] Backups são criptografados (se contém dados sensíveis)
- [ ] Documentação de recuperação está atualizada

## ⚠️ Importante

1. **Teste seus backups regularmente**: Um backup não testado é inútil
2. **Regra 3-2-1**: 3 cópias dos dados, 2 mídias diferentes, 1 cópia offsite
3. **Criptografe backups sensíveis**: Use `gpg` ou ferramentas similares
4. **Monitore falhas**: Configure alertas se backups falharem
5. **Documente procedimentos**: Mantenha runbook atualizado

## 🔐 Criptografia de Backups

```bash
# Backup criptografado
docker-compose exec -T postgres pg_dump -U church_admin -d church_management | \
  gzip | \
  gpg --symmetric --cipher-algo AES256 > backup_encrypted.sql.gz.gpg

# Descriptografar e restaurar
gpg --decrypt backup_encrypted.sql.gz.gpg | \
  gunzip | \
  docker-compose exec -T postgres psql -U church_admin -d church_management
```

## 📞 Suporte

Em caso de problemas com backup/restauração:
1. Verificar logs: `tail -100 logs/backup.log`
2. Verificar espaço em disco: `df -h`
3. Verificar permissões: `ls -la backups/`
4. Contatar o administrador do sistema
