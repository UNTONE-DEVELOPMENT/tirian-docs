---
title: Deploy
order: 3
---

Deploys are run by the server itself, and only when you start one. SSH in and, in the site's checkout:

```bash
./harmony deploy
```

That deploys the newest tag. Tags are compared as versions, so `0.10.0` counts as newer than `0.9.0`. Tags without a `tirian.json` are skipped, so a site that moved to Tirian in the same repository can keep its old ones. To deploy a specific one, for example to roll back, give it:

```bash
./harmony deploy 0.9.0
```

A deploy runs these steps, writing each one to `storage/deploy.log`:

1. `git fetch --tags --force`
2. `git checkout --force <tag>`, or `git pull --ff-only` when there's no tag to deploy
3. `git submodule update --init --recursive`, if there are submodules
4. `composer install --no-dev --optimize-autoloader`
5. the frontend: downloaded from GitHub Actions with the Deploy plugin on, otherwise built on the server
6. migrations, see below
7. every [deploy task](../../Guide/Harmony/Tasks.md#on-every-deploy), if the site has a database
8. each command in `after_deploy` from `tirian.json`, for things that aren't a task

| Option | What it does |
| --- | --- |
| `deploy` | Deploys the newest tag. |
| `deploy <tag>` | Deploys that tag. |
| `deploy <tag> --artifact <file>` | Uses a frontend build you already have. |

Without the Deploy plugin the frontend is built on the server with `bun install --frozen-lockfile` and a Vite build, so the server needs Bun.

Sites with [services](../Services/Index.md) install the services' packages on the server either way, and tell the services to restart once the deploy is done.

[Fast tasks](../../Guide/Harmony/Tasks.md#more-than-once-a-minute) restart on the new code too. A deploy doesn't set up systemd units, so after deploying a site's first fast task, run `./harmony cron:units` on the server and add the new service.

Read the log with `./harmony deploy:log`, or `./harmony deploy:log 200` for more lines.

### The first time on a server

```bash
git clone https://github.com/me/my-site /var/www/my-site
cd /var/www/my-site
cp .env.example .env    # and fill it in
composer install --no-dev
./harmony deploy
```

After that:

- For nginx, include `vendor/tirian/framework/nginx/site.conf` in the site's server block. Copy it first, the root and the PHP socket in it have to be changed.
- PHP has to be able to write to `storage/`.
- `./harmony cron:units` prints what runs the [tasks](../../Guide/Harmony/Tasks.md#scheduling), and `./harmony services:units` does the same for [services](../Services/Index.md#running-them).

### Migrations during a deploy

If there are pending migrations, the site goes into [maintenance mode](../../Guide/Harmony/Maintenance.md) while they run and comes out when they're done. With nothing pending, only database views are synced and the site stays up. If there's no database configured, this step is skipped.

### Failures and overlaps

A failed step stops the deploy and is logged with its output. If it failed during migrations, maintenance mode stays on so nobody uses a half migrated site. Fix the problem, then run `./harmony up`.

Only one deploy runs at a time. If another is started meanwhile, it's queued and runs right after. Only the newest queued one is kept.

## The Deploy plugin

With the plugin on, the frontend is built by GitHub Actions instead of on the server, so the server only needs Bun when the site has [services](../Services/Index.md):

1. You push a tag.
2. GitHub Actions runs `.github/workflows/deploy.yml`, which builds the frontend and uploads it as an artifact called `app-bundle`.
3. When you run `./harmony deploy`, it finds that tag's workflow run, waits for it if it's still going, downloads the artifact and deploys with it.

```php
$app->Enable(Deploy::class);
```

```json
{
    "plugins": {
        "deploy": {
            "repositoryOwner": "me",
            "repository": "my-site"
        }
    }
}
```

```bash
DEPLOY_GITHUB_TOKEN=
```

| Setting | Where | Default | What it's for |
| --- | --- | --- | --- |
| `repositoryOwner` | `tirian.json` | | The GitHub user or org. Required. |
| `repository` | `tirian.json` | | The repository name. Required. |
| `waitSeconds` | `tirian.json` | `15` | How often to check whether the workflow run is done. |
| `timeoutSeconds` | `tirian.json` | `1800` | How long to wait for the workflow run before giving up. |
| `webhook` | `tirian.json` | `false` | Deploy automatically when a tag is pushed, see below. |
| `DEPLOY_GITHUB_TOKEN` | `.env` | | A token that can read the repository's actions and artifacts. Required. |
| `DEPLOY_WEBHOOK_SECRET` | `.env` | | The webhook's secret. Required when `webhook` is on. |
| `DEPLOY_GITHUB_API` | `.env` | `https://api.github.com` | For GitHub Enterprise. |

The workflow comes with every new site. It needs to upload an artifact named `app-bundle` holding `app.tar.gz`, which is what `harmony build --artifact` writes.

### Deploying on push

Off by default. With `"webhook": true`, GitHub can start a deploy itself whenever a tag is pushed. In the repository's settings, add a webhook:

- Payload url: your `URL` plus `/api/deploy/webhook`
- Content type: `application/json`
- Secret: the same value as `DEPLOY_WEBHOOK_SECRET`
- Events: just the push event

GitHub signs each request with the secret, and requests with a wrong signature are refused. Pushes to branches, and deleted tags, are ignored. The webhook works even while the site is in maintenance mode.

## The build

```bash
./harmony build              # vite build into public/dist
./harmony build --artifact   # and pack it into app.tar.gz
```

The artifact holds `public/dist`, plus any paths listed in `tirian.json` under `artifact`, for other generated files the deploy should bring along. Source maps are in there too with [ErrorCollector](ErrorCollector.md) on:

```json
{
    "artifact": ["public/generated"],
    "after_deploy": ["systemctl reload nginx"]
}
```
