/**
 * PM2 ecosystem — Coko-Home.
 *
 * Démarrage rapide :
 *   pnpm pm2 start ecosystem.config.cjs --only coko-home-dev
 *   pnpm pm2 save               # sauvegarde la liste pour resurrect au reboot
 *   pnpm pm2 logs coko-home-dev # tail des logs
 *   pnpm pm2 restart coko-home-dev
 *
 * Pour relancer automatiquement après reboot du VPS :
 *   pnpm pm2 startup           # affiche une commande `sudo` à coller une fois
 *   sudo <la commande affichée>
 *   pnpm pm2 save
 *
 * Deux processes définis :
 * - `coko-home-dev`  : `next dev` exposé sur 0.0.0.0:3004, HMR actif, pour le suivi client.
 * - `coko-home`      : `next start` après build, à privilégier en prod (plus léger, plus stable).
 */
module.exports = {
  apps: [
    {
      name: 'coko-home-dev',
      cwd: __dirname,
      script: './node_modules/next/dist/bin/next',
      args: 'dev --hostname 0.0.0.0 --port 3004',
      interpreter: 'node',
      // Mode fork (pas cluster) car `next dev` n'est pas conçu pour multi-process.
      exec_mode: 'fork',
      instances: 1,
      // Pas de watch PM2 — Next gère lui-même le HMR.
      watch: false,
      autorestart: true,
      max_restarts: 10,
      min_uptime: '30s',
      max_memory_restart: '1500M',
      env: {
        NODE_ENV: 'development',
      },
      out_file: './logs/dev-out.log',
      error_file: './logs/dev-error.log',
      merge_logs: true,
      time: true,
    },
    {
      name: 'coko-home',
      cwd: __dirname,
      script: './node_modules/next/dist/bin/next',
      args: 'start --hostname 0.0.0.0 --port 3000',
      interpreter: 'node',
      // Cluster pour profiter de plusieurs CPUs en prod.
      exec_mode: 'cluster',
      instances: 'max',
      watch: false,
      autorestart: true,
      max_memory_restart: '600M',
      env: {
        NODE_ENV: 'production',
      },
      out_file: './logs/prod-out.log',
      error_file: './logs/prod-error.log',
      merge_logs: true,
      time: true,
    },
  ],
};
