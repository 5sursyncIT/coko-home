# Déploiement — Coko-Home

## Développement local

Postgres tourne en **Docker** uniquement en dev (`docker-compose.yml` à la racine, port hôte `5433`). L'app Next.js tourne en natif (`pnpm dev`) pour un HMR rapide.

```bash
docker compose up -d            # Postgres 16
pnpm prisma migrate dev         # migrations
pnpm dev                        # serveur dev sur :3000
```

La prod n'utilise **pas** Docker — choix délibéré pour réduire la conso RAM sur le VPS et garder une ops standard. À reconsidérer en Phase 2 quand des services additionnels (Redis, workers paiement) entreront en jeu.

## Cible prod : VPS Contabo Ubuntu 22.04 LTS

Spécification minimale recommandée :
- 4 vCPU, 8 GB RAM, 100 GB SSD NVMe
- Cloudflare devant (gratuit, DNS + CDN + WAF basique)
- Domaine pointé vers le VPS via Cloudflare (mode proxy activé)

## Bootstrap serveur

```bash
# Utilisateur applicatif
adduser cokohome
usermod -aG sudo cokohome

# Mises à jour + auto security updates
apt update && apt upgrade -y
apt install -y unattended-upgrades

# Stack système
apt install -y nginx postgresql-16 git ufw fail2ban certbot python3-certbot-nginx

# Node 20 via nvm (côté user cokohome)
sudo -u cokohome bash -c '
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
  source ~/.nvm/nvm.sh
  nvm install 20 && nvm alias default 20
  npm install -g pm2 pnpm
'
```

## Pare-feu

```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp     # SSH
ufw allow 80/tcp     # HTTP (redirect HTTPS)
ufw allow 443/tcp    # HTTPS
ufw enable
```

## SSH durci

`/etc/ssh/sshd_config.d/99-cokohome.conf` :
```
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
```

```bash
systemctl restart sshd
```

`fail2ban` : config par défaut suffisante pour SSH (bantime 1 h après 5 échecs). Activer aussi le jail `nginx-limit-req` si rate-limit Nginx ajouté.

## PostgreSQL

```bash
sudo -u postgres psql <<EOF
CREATE DATABASE cokohome;
CREATE USER cokohome WITH ENCRYPTED PASSWORD 'GENERATED_VIA_PWGEN';
GRANT ALL PRIVILEGES ON DATABASE cokohome TO cokohome;
ALTER DATABASE cokohome OWNER TO cokohome;
EOF
```

`/etc/postgresql/16/main/postgresql.conf` ajustements (8 GB RAM) :
```
listen_addresses = 'localhost'
max_connections = 50
shared_buffers = 2GB
effective_cache_size = 6GB
work_mem = 16MB
maintenance_work_mem = 512MB
wal_compression = on
```

`/etc/postgresql/16/main/pg_hba.conf` : conserver `local md5` pour `cokohome`.

## Nginx

`/etc/nginx/sites-available/cokohome` :

```nginx
server {
    listen 80;
    server_name coko-home.sn www.coko-home.sn;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name coko-home.sn www.coko-home.sn;

    ssl_certificate     /etc/letsencrypt/live/coko-home.sn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/coko-home.sn/privkey.pem;
    ssl_protocols TLSv1.3;
    ssl_prefer_server_ciphers on;

    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;
    add_header X-Frame-Options DENY always;
    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1024;

    # Statiques Next.js (cache long, immutable)
    location /_next/static/ {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 200 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Rate limit endpoints sensibles
    location /api/auth/ {
        limit_req zone=auth burst=10 nodelay;
        proxy_pass http://localhost:3000;
        include /etc/nginx/snippets/proxy.conf;
    }

    location / {
        proxy_pass http://localhost:3000;
        include /etc/nginx/snippets/proxy.conf;
    }

    client_max_body_size 12M;  # uploads images
}
```

`/etc/nginx/snippets/proxy.conf` :
```
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto https;
proxy_http_version 1.1;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

`/etc/nginx/conf.d/limit-req.conf` :
```
limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;
```

```bash
ln -s /etc/nginx/sites-available/cokohome /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

TLS via Let's Encrypt :
```bash
certbot --nginx -d coko-home.sn -d www.coko-home.sn
```

Renouvellement automatique : déjà en cron via `certbot.timer` systemd.

## PM2

`ecosystem.config.js` (à la racine du projet) :
```js
module.exports = {
  apps: [{
    name: 'cokohome',
    cwd: '/var/www/cokohome',
    script: 'node_modules/next/dist/bin/next',
    args: 'start -p 3000',
    instances: 2,
    exec_mode: 'cluster',
    env: { NODE_ENV: 'production' },
    max_memory_restart: '1G',
    error_file: '/var/log/cokohome/error.log',
    out_file: '/var/log/cokohome/out.log',
    merge_logs: true,
    time: true,
  }],
};
```

```bash
mkdir -p /var/log/cokohome && chown cokohome:cokohome /var/log/cokohome
sudo -u cokohome bash -c '
  cd /var/www/cokohome
  pm2 start ecosystem.config.js
  pm2 save
'
pm2 startup systemd -u cokohome --hp /home/cokohome
```

## Variables d'environnement

`.env.production` (jamais commité, mode 600, owner cokohome) :
```
DATABASE_URL=postgresql://cokohome:...@localhost:5432/cokohome
JWT_SECRET=...                               # 32+ chars, généré pwgen
WHATSAPP_BUSINESS_NUMBER=221XXXXXXXXX
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=cokohome-images
R2_PUBLIC_URL=https://images.coko-home.sn    # custom domain Cloudflare R2
NEXT_PUBLIC_SITE_URL=https://coko-home.sn
NODE_ENV=production
```

## Cloudflare R2

1. Créer le bucket `cokohome-images`
2. Activer le custom domain `images.coko-home.sn` (CNAME automatique)
3. Créer un token API avec scope `Object Read & Write` limité à ce bucket
4. CORS sur le bucket (R2 dashboard → Settings → CORS) :
   ```json
   [{
     "AllowedOrigins": ["https://coko-home.sn"],
     "AllowedMethods": ["GET", "HEAD"],
     "MaxAgeSeconds": 3600
   }]
   ```
5. Activer **versioning** (rétention 30 j sur les anciennes versions)

Upload côté serveur via SDK S3 standard (`@aws-sdk/client-s3`, endpoint custom).

## Sauvegardes

### PostgreSQL

`/etc/cron.daily/backup-cokohome` :
```bash
#!/bin/bash
set -euo pipefail
DATE=$(date +%Y%m%d)
DEST=/var/backups/cokohome
mkdir -p $DEST

sudo -u postgres pg_dump -Fc cokohome | gzip > $DEST/db-$DATE.dump.gz

# Rotation locale (30 j)
find $DEST -name 'db-*.dump.gz' -mtime +30 -delete

# Réplication off-site (R2 bucket dédié)
rclone copy $DEST/db-$DATE.dump.gz r2-backup:cokohome-backups/db/
```

```bash
chmod +x /etc/cron.daily/backup-cokohome
```

**Restauration test** : à effectuer **trimestriellement** sur instance staging :
```bash
gunzip -c db-YYYYMMDD.dump.gz | pg_restore -d cokohome_staging --clean --if-exists
```

Documenter chaque test (date, durée, succès/échec).

### R2

R2 a sa propre durabilité (11×9). Le **versioning** activé permet de récupérer une image écrasée. Pas de backup additionnel nécessaire.

### Configuration

Variables `.env` jamais sauvegardées dans la DB ; conserver une copie chiffrée hors-VPS (gestionnaire de mots de passe du marchand).

## CI/CD

### MVP — déploiement manuel suffisant

```bash
ssh cokohome@vps
cd /var/www/cokohome
git pull
pnpm install --frozen-lockfile
pnpm build
pnpm prisma migrate deploy
pm2 reload cokohome
```

### Phase 2 — GitHub Actions

`.github/workflows/deploy.yml` (template) :
```yaml
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: webfactory/ssh-agent@v0.9.0
        with:
          ssh-private-key: ${{ secrets.DEPLOY_KEY }}
      - run: |
          ssh -o StrictHostKeyChecking=no cokohome@vps.coko-home.sn '
            cd /var/www/cokohome &&
            git pull &&
            pnpm install --frozen-lockfile &&
            pnpm build &&
            pnpm prisma migrate deploy &&
            pm2 reload cokohome
          '
```

## Monitoring

### Phase 1 — minimal

- PM2 logs : `pm2 logs cokohome --lines 200`
- Nginx access/error log : `/var/log/nginx/` (rotation 14 j via `logrotate`)
- Healthcheck : `GET /api/health` → `200 { ok: true, version, uptime }`
- Uptime externe : Cloudflare ou UptimeRobot (gratuit) → ping `/api/health` toutes les 5 min

### Phase 2 — si volume justifie

- Better Stack ou Grafana Cloud free tier (logs + uptime + alerting)
- Slack/email alert sur 5xx > 1% sur 5 min

## Runbook (incidents fréquents)

### Site down
1. `pm2 status` — process running ?
2. `pm2 logs cokohome --lines 50` — erreurs récentes ?
3. `systemctl status nginx postgresql`
4. `df -h` — disque plein ?
5. Si tout OK localement, vérifier Cloudflare status

### Postgres saturé (connexions)
- `SELECT count(*) FROM pg_stat_activity;`
- `SELECT pid, query, state FROM pg_stat_activity WHERE state != 'idle';`
- Tuer les requêtes longues : `SELECT pg_terminate_backend(pid)`

### R2 inaccessible
- Servir les images depuis un fallback Cloudflare cache (déjà en place via custom domain)
- Si downtime prolongé, switch DNS vers Cloudflare Images temporairement
