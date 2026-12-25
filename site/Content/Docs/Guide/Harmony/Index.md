---
title: Harmony
order: 40
description: The command line tool.
---

Harmony is Tirian's command line tool. Every site has a `harmony` script in its root that loads `boot.php`, so commands see the same config and plugins the site does.

```bash
./harmony              # lists every command
./harmony db:migrate
```

## Commands

### Running the site

| Command | What it does |
| --- | --- |
| `dev [port]` | PHP's dev server plus a Vite watch build and every [service](../../Backend/Services/Index.md), with live reload. See [Getting started](../GettingStarted.md#run-it). |
| `install [--frozen]` | Writes the root `package.json` workspace list and runs `bun install`. `--frozen` fails instead of changing `bun.lock`, for CI. |
| `run [ip:port]` | Only the PHP dev server, no Vite. Defaults to `127.0.0.1:8900`. |
| `build [--artifact]` | Builds the frontend for production into `public/dist`, and packs `app.tar.gz` with `--artifact`. |
| `routes` | Lists every route with its method, type, file and route block keys. |

### Config

| Command | What it does |
| --- | --- |
| `env:check` | Shows every config key, where its value comes from and what's wrong. See [Configuration](../Configuration.md). |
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

See [Migrations](../../Backend/Database/Migrations.md) and [Database views](../../Backend/Database/Views.md).

### Tasks

| Command | What it does |
| --- | --- |
| `task` | Lists every task. |
| `task <Name>` | Runs a task. |
| `cron` | Runs every scheduled task that's due, once. |
| `cron:run` | Keeps running `cron` every minute. |
| `cron:fast` | Keeps running the tasks with a frequency under a minute. |

See [Tasks and cron](Tasks.md).

### Services

| Command | What it does |
| --- | --- |
| `service` | Lists every service. |
| `service <Name>` | Runs one service. |
| `service all` | Runs cron and every service, and restarts the ones that stop. |
| `services:units` | Prints the systemd unit that runs `service all`. |

See [Running services](../../Backend/Services/Running.md).

### Roles

| Command | What it does |
| --- | --- |
| `roles:list` | Lists every role. |
| `roles:give <user id> <role key>` | Gives a user a role. |
| `roles:take <user id> <role key>` | Takes it away. |

These come with the [Roles plugin](../../Backend/Plugins/Roles.md), so they're only there when it's on.

### Testing

| Command | What it does |
| --- | --- |
| `test [flow or task] [--show]` | Uses the site in a real browser, the `Full` flow by default. Only with `DEV=true`. See [Testing](../Testing.md). |

### Users

| Command | What it does |
| --- | --- |
| `user:scrub <user id> [--yes]` | Removes every mention of a user from the database, only with `DEV=true`. Asks first, unless there's `--yes`. |

See [Scrubbing a user](../../Backend/Database/DataControllers.md#scrubbing-a-user).

### Translations

Only with the [Translations plugin](../../Backend/Plugins/Translations.md).

| Command | What it does |
| --- | --- |
| `translations:extract` | Writes `messages.pot` from every string in PHP and JS. |
| `translations:compile` | Turns the `.po` files into what the site reads. |
| `translations:push` | Extracts, then pushes `messages.pot` to the translations' own repository. |
| `translations:workflow` | Writes a GitHub workflow that does that on every push to `main`. |

### Deploys and maintenance

| Command | What it does |
| --- | --- |
| `tag <version> [--no-test]` | Makes a git tag. Runs the tests first with `TEST_BEFORE_TAG=true`. |
| `deploy [tag]` | Deploys the newest tag, or the one given. See [Deploy](../../Backend/Plugins/Deploy.md). |
| `deploy:log [lines]` | Shows the end of the deploy log. |
| `deploy:tasks` | Runs every [deploy task](Tasks.md#on-every-deploy), deploys do this by themselves. |
| `down [seconds]` | Turns [maintenance mode](Maintenance.md) on. |
| `up` | Turns it off. |

### New sites

| Command | What it does |
| --- | --- |
| `new <folder>` | Makes a new site. `--react`, `--svelte`, `--framework <path>`, `--no-install`. |
| `init` | Scaffolds the current folder, keeping files that exist. Same options. |

### Framework

| Command | What it does |
| --- | --- |
| `framework:link [path]` | Uses a local framework checkout instead of the installed one. Defaults to `../tirian-framework`. See [Working on the framework](../GettingStarted.md#working-on-the-framework). |
| `framework:unlink` | Goes back to the version in `composer.lock`. |
| `framework:update` | Updates to the newest framework tag, `bun.lock` included. A link stays in place. |

`new` and `init` also work outside a site: from a framework checkout (`./tirian-framework/harmony new ./site`) or through composer (`vendor/bin/harmony new ./site`). Everything else needs a site.

## Exit codes and config problems

Commands exit with `1` when they fail, so they're safe to chain and use in scripts. If the site's config has problems, most commands refuse to run and print them. The commands that help you fix config, or don't need it, run anyway.

## Your own commands

A class in `site/Commands/` that extends `Tirian\Harmony\HarmonyCommand` is a command:

```php
// site/Commands/ClearAvatars.php
<?php
namespace Site\Commands;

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
| `static $group` | The heading it's listed under. Defaults to `Site`, a new name makes a new group. |
| `static $usage` | The arguments, shown after the name in the list, like `<user id>` or `[port]`. |
| `static $flags` | An array of flags, shown on their own line under the command, like `["--dry-run"]`. |
| `static $dangerous` | Set to `true` to show it in red in the list, for commands that delete or undo things. |
| `static $allowInvalidConfig` | Set to `true` to run even when the config has problems. |
| `Run($params)` | The arguments after the command name. Return an int to set the exit code. |

A site command with the same name as a built in one replaces it. For one off jobs that change data, a [task](Tasks.md) is usually a better fit, since it can also run on a schedule or from a migration.
