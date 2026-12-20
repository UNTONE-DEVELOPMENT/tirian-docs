---
title: Deploy
order: 3
---

Deploys are run by the server itself: it checks out a git tag, installs, puts the built frontend in place and migrates. You can run one by hand with Harmony, or let the Deploy plugin start one when a tag is pushed to GitHub.

## By hand

On the server, in the site's checkout:

```bash
./harmony deploy v1.4.0
```

A deploy runs these steps, writing each one to `storage/deploy.log`:

1. `git fetch --tags --force`
2. `git checkout --force <tag>`, or `git pull --ff-only` when no tag is given
3. `git submodule update --init --recursive`, if there are submodules
4. `composer install --no-dev --optimize-autoloader`
5. the frontend: unpack a built artifact, or build it on the server
6. migrations, see below
7. each command in `after_deploy` from `tirian.json`

| Option | What it does |
| --- | --- |
| `deploy` | Pulls the current branch instead of a tag. |
| `deploy <tag>` | Deploys that tag. |
| `deploy <tag> --artifact` | Uses the frontend built by GitHub Actions for the tag's commit. Needs the plugin. |
| `deploy <tag> --artifact <file>` | Uses a frontend build you already have. |

Without `--artifact` the frontend is built on the server with `npm ci` (or `npm install`) and a Vite build.

Read the log with `./harmony deploy:log`, or `./harmony deploy:log 200` for more lines.

### Migrations during a deploy

If there are pending migrations, the site goes into [maintenance mode](../harmony/maintenance.md) while they run and comes out when they're done. With nothing pending, only database views are synced and the site stays up. If there's no database configured, this step is skipped.

### Failures and overlaps

A failed step stops the deploy and is logged with its output. If it failed during migrations, maintenance mode stays on so nobody uses a half migrated site. Fix the problem, then run `./harmony up`.

Only one deploy runs at a time. If another is started meanwhile, it's queued and runs right after. Only the newest queued one is kept.

## From GitHub

With the plugin on, pushing a tag deploys it:

1. You push a tag.
2. GitHub Actions runs `.github/workflows/deploy.yml`, which builds the frontend and uploads it as an artifact called `app-bundle`.
3. GitHub sends a webhook to the site, which starts `harmony deploy <tag> --artifact` in the background.
4. The deploy waits for that workflow run to finish, downloads the artifact and deploys with it.

The frontend never has to be built on the server.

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
DEPLOY_WEBHOOK_SECRET=
```

| Setting | Where | Default | What it's for |
| --- | --- | --- | --- |
| `repositoryOwner` | `tirian.json` | | The GitHub user or org. Required. |
| `repository` | `tirian.json` | | The repository name. Required. |
| `waitSeconds` | `tirian.json` | `15` | How often to check whether the workflow run is done. |
| `timeoutSeconds` | `tirian.json` | `1800` | How long to wait for the workflow run before giving up. |
| `DEPLOY_GITHUB_TOKEN` | `.env` | | A token that can read the repository's actions and artifacts. Required. |
| `DEPLOY_WEBHOOK_SECRET` | `.env` | | The webhook's secret. Required. |
| `DEPLOY_GITHUB_API` | `.env` | `https://api.github.com` | For GitHub Enterprise. |

### Setting up the webhook

In the repository's settings, add a webhook:

- Payload url: your `URL` plus `/api/deploy/webhook`
- Content type: `application/json`
- Secret: the same value as `DEPLOY_WEBHOOK_SECRET`
- Events: just the push event

Requests with a wrong signature are refused. Pushes to branches, and deleted tags, are ignored. The webhook works even while the site is in maintenance mode.

The workflow comes with every new site. It needs to upload an artifact named `app-bundle` holding `app.tar.gz`, which is what `harmony build --artifact` writes.

## The build

```bash
./harmony build              # vite build into public/dist
./harmony build --artifact   # and pack it into app.tar.gz
```

The artifact holds `public/dist`, plus any paths listed in `tirian.json` under `artifact`, for other generated files the deploy should bring along:

```json
{
    "artifact": ["public/generated"],
    "after_deploy": ["php harmony task Single.WarmCache"]
}
```
