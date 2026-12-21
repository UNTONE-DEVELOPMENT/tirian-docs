---
title: Harmony
order: 40
description: The command line tool.
---

Harmony is Tirian's command line tool. Every site has a `harmony` script in its root that loads `app/boot.php`, so commands see the same config and plugins the site does.

```bash
./harmony              # lists every command
./harmony db:migrate
```

## Commands

### Running the site

| Command | What it does |
| --- | --- |
| `dev [port]` | PHP's dev server plus a Vite watch build, with live reload. See [Getting started](../getting-started.md#run-it). |
| `run [ip:port]` | Only the PHP dev server, no Vite. Defaults to `127.0.0.1:8900`. |
| `build [--artifact]` | Builds the frontend for production into `public/dist`, and packs `app.tar.gz` with `--artifact`. |
| `routes` | Lists every route with its method, type, file and route block keys. |

### Config

| Command | What it does |
| --- | --- |
| `env:check` | Shows every config key, where its value comes from and what's wrong. See [Configuration](../configuration.md). |
| `env:migrate` | Renames old key names in `.env` to their current names. |

### Database

| Command | What it does |
| --- | --- |
| `db:create <Name>` | Makes an empty migration. |
| `db:generate <Name>` | Writes a migration from changes made straight to the database. |
| `db:migrate` | Runs pending migrations, then syncs database views. `--target=<version>`, `--dry-run`. |
| `db:rollback` | Rolls back the last migration. `--target=<version>`, `--date=<date>`, `--dry-run`. |
| `db:status` | Lists migrations and whether they ran. |
| `db:seed` | Runs seeders. `--seed=<Name>` for one. |
| `db:views` | Syncs database views. |

See [Migrations](../database/migrations.md) and [Database views](../database/views.md).

### Tasks

| Command | What it does |
| --- | --- |
| `task` | Lists every task. |
| `task <Name>` | Runs a task. |
| `cron` | Runs every scheduled task that's due. Meant to run every minute. |
| `cron:units` | Prints systemd units that run `cron` every minute. |

See [Tasks and cron](tasks.md).

### Deploys and maintenance

| Command | What it does |
| --- | --- |
| `deploy [tag]` | Deploys the newest tag, or the one given. See [Deploy](../plugins/deploy.md). |
| `deploy:log [lines]` | Shows the end of the deploy log. |
| `down [seconds]` | Turns [maintenance mode](maintenance.md) on. |
| `up` | Turns it off. |

### New sites

| Command | What it does |
| --- | --- |
| `new <folder>` | Makes a new site. `--react`, `--svelte`, `--framework <path>`, `--no-install`. |
| `init` | Scaffolds the current folder, keeping files that exist. Same options. |

### Framework

| Command | What it does |
| --- | --- |
| `framework:link [path]` | Uses a local framework checkout instead of the installed one. Defaults to `../tirian-framework`. See [Working on the framework](../getting-started.md#working-on-the-framework). |
| `framework:unlink` | Goes back to the version in `composer.lock`. |
| `framework:update` | Updates to the newest framework tag. A link stays in place. |

`new` and `init` also work outside a site: from a framework checkout (`./tirian-framework/harmony new ./site`) or through composer (`vendor/bin/harmony new ./site`). Everything else needs a site.

## Exit codes and config problems

Commands exit with `1` when they fail, so they're safe to chain and use in scripts. If the site's config has problems, most commands refuse to run and print them. The commands that help you fix config, or don't need it, run anyway.

## Your own commands

A class in `src/HarmonyCommands/` that extends `Tirian\Harmony\HarmonyCommand` is a command:

```php
// src/HarmonyCommands/ClearAvatars.php
<?php
namespace App\HarmonyCommands;

use Tirian\Database\Connection;
use Tirian\Harmony\HarmonyCommand;

class ClearAvatars extends HarmonyCommand
{
    public static $name = "users:clear-avatars";
    public static $description = "remove every avatar url";

    function Run($params)
    {
        Connection::execSimpleOperation("UPDATE Users SET Avatar = ''");
        echo "Done\n";
        return 0;
    }
}
```

```bash
./harmony users:clear-avatars
```

| Member | What it's for |
| --- | --- |
| `static $name` | The command name. Defaults to the lowercase class name. |
| `static $description` | Shown in the command list. |
| `static $allowInvalidConfig` | Set to `true` to run even when the config has problems. |
| `Run($params)` | The arguments after the command name. Return an int to set the exit code. |

A site command with the same name as a built in one replaces it. For one off jobs that change data, a [task](tasks.md) is usually a better fit, since it can also run on a schedule or from a migration.
