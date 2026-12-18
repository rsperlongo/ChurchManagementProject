# PostgreSQL and uploads backup

The backup script is intended for a host running this repository's Docker
Compose PostgreSQL service. It encrypts database and uploads backups with
[`age`](https://age-encryption.org/) before writing them to `./backups/`.
Redis is omitted because it is used as a rebuildable cache, not as the
authoritative store for application data.

## One-time setup

1. Install Docker Compose and `age` on the backup host.
2. Generate an age key pair with `umask 077 && age-keygen -o <secure-key-file>`.
3. Keep the private identity outside the application host when possible. Store
   the public recipient in the host's protected environment configuration as
   `BACKUP_ENCRYPTION_RECIPIENT`.
4. Ensure the Docker Compose `.env` exists locally and is not committed.

The private identity is required only to restore backups. Losing it makes the
encrypted backups unrecoverable.

## Run a backup

```bash
BACKUP_ENCRYPTION_RECIPIENT='<age-public-recipient>' \
  BACKUP_RETENTION_DAYS=30 \
  ./scripts/backup.sh
```

The script fails if encryption is unavailable, the PostgreSQL dump fails, or
the backup is empty. It deletes only `.age` archives older than the configured
retention period. Keep a second copy in a separate failure domain; the local
script does not upload files to off-site/object storage.

For a daily run on a Linux Docker Compose host, install `age`, store the public
recipient in `/etc/church-backup-recipient`, then add a cron entry:

```cron
0 2 * * * cd /srv/church && BACKUP_ENCRYPTION_RECIPIENT="$(cat /etc/church-backup-recipient)" ./scripts/backup.sh >> /var/log/church-backup.log 2>&1
```

Protect the recipient file and log directory with the host's normal access
controls. For managed databases, configure the hosting provider's automated,
encrypted backups and point-in-time recovery instead of relying on this
Compose-specific script.

## Restore and test recovery

Restore into an isolated PostgreSQL instance first. The age private identity
must be available only to the recovery operator:

```bash
make restore \
  BACKUP_FILE=./backups/postgres_<timestamp>.dump.age \
  AGE_IDENTITY_FILE=/secure/path/age-identity.txt
```

To restore the uploads archive:

```bash
age --decrypt --identity /secure/path/age-identity.txt \
  ./backups/uploads_<timestamp>.tar.gz.age | tar -xz
```

Run and document a restore test before production launch and periodically
afterward. The repository does not yet configure off-site storage, managed
database backups, retention policies at a cloud provider, or alerting; these
depend on the selected hosting target.
