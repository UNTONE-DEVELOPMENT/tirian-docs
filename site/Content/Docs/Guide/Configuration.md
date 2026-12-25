---
title: Configuration
order: 2
description: .env, tirian.json and app config.
---

A site has two config files, and they hold different things:

| File | Committed | What goes in it |
| --- | --- | --- |
| `.env` | no | Secrets and anything that changes per machine: database login, OAuth secrets, `URL`, `DEV`. |
| `tirian.json` | yes | Project settings that are the same everywhere: the name, plugin settings, build and deploy options. |

Commit a `.env.example` with every key the site expects, empty where it's a secret.

Real environment variables win over `.env`, so `DB_NAME=other ./harmony db:migrate` works for a single command.

## Keys are defined, not just read

Every `.env` key has to be defined somewhere, with a type. The framework defines its own, plugins define theirs, and the site defines its own in `site/AppConfig.php`. That's what lets Tirian tell you a key is missing, misspelled or the wrong type before anything breaks.

```bash
./harmony env:check
```

`env:check` prints every key, its type, where its value came from, and what's wrong: missing required keys, keys in `.env` nothing defines, and plugins set up in `tirian.json` that are never enabled.

A required `.env` key that isn't set only counts as a problem in production. With `DEV=true` the site runs without it, see [Missing keys in dev](#missing-keys-in-dev).

On the web, a config problem stops every request with a 500. The problems are written to the PHP error log, and shown on the page when `DEV=true`. On the command line it stops most commands. The ones that don't need a working config still run: `env:check`, `env:migrate`, `install`, `dev`, `build`, `up`, `down`, `services:units`, `deploy:log`, `new`, `init`, and everything under `framework:` and `translations:`.

## Framework keys

| Key | Type | Default | What it's for |
| --- | --- | --- | --- |
| `URL` | string | `""` | The site's public url. Used for absolute embed urls and the `sameOrigin` check. |
| `DEV` | bool | `false` | Dev mode: error pages and api errors show details, timings and the [dev menu](DebugPanel.md) are on, and `db:migrate` refreshes `Schema.php`. |
| `DB_HOST` | string | `""` | Database host. |
| `DB_USER` | string | `""` | Database user. |
| `DB_PASS` | string | `""` | Database password. |
| `DB_NAME` | string | `""` | Database name. |

The `TEST_` keys are for [testing](Testing.md#settings).

```php
use Tirian\Config\FrameworkConfig;

FrameworkConfig::Get("URL");
FrameworkConfig::IsDev();
```

## App config

Put the site's own keys in `site/AppConfig.php`. It's picked up on its own, there's nothing to register.

```php
// site/AppConfig.php
<?php
namespace Site;

use Tirian\Config\AppConfigProvider;

class AppConfig extends AppConfigProvider
{
    function Define()
    {
        $this->Key("APP_NAME", "string", required: true);
        $this->Key("APP_GREETING", "string", default: "hello");
    }
}
```

```php
<h1><?= e(Site\AppConfig::Get("APP_GREETING")) ?></h1>
```

The class has to be `Site\AppConfig` and extend `Tirian\Config\AppConfigProvider`. It can't define a key the framework or a plugin already owns.

### Key()

```php
$this->Key($name, $type = "string", $required = false, $default = null, $aliases = [], $source = "env");
```

| Argument | What it does |
| --- | --- |
| `$type` | `string`, `int`, `bool`, `list` or `json`. The value is checked and converted. |
| `$required` | A missing required key is a config problem, except for `.env` keys in dev. An empty value counts as missing. |
| `$default` | Used when the key isn't set and isn't required. |
| `$aliases` | Old names that still work, with a deprecation warning in the log. |
| `$source` | `env` reads `.env`, `json` reads the same name from `tirian.json`. |

| Type | Written as | You get |
| --- | --- | --- |
| `bool` | `true`, `false`, `1`, `0` | `true` or `false` |
| `int` | `42` | `42` |
| `list` | `a, b, c` | `["a", "b", "c"]` |
| `json` | `{"a": 1}` | a decoded array |

### Missing keys in dev

Mark a key `required` when production needs it. Nobody needs mail or error webhooks working to do dev work, so with `DEV=true` a missing one doesn't stop anything. `harmony dev` lists what isn't set when it starts, and so does `env:check`. A value of the wrong type is still a problem, and so is a missing required key in `tirian.json`.

Code that can do without its keys checks with `Skip()` first:

```php
if (AppConfig::Skip("contact mail", ["MAIL_HOST", "MAIL_USER", "MAIL_PASS"])) {
    return;
}
```

It returns `true` when any of the keys is empty, and logs what was skipped:

```
Tirian: skipped contact mail, not set: MAIL_HOST, MAIL_USER, MAIL_PASS
```

In production required keys are always there, so nothing gets skipped by accident. Keys that aren't required can be empty anywhere, so `Skip()` works for features that are optional in production too.

Without `Skip()`, `Get()` throws as soon as something asks for the missing key. That's what you want for things that can't drop out: `/login` without OAuth keys shows an error naming the key, and the rest of the site works.

`FrameworkConfig::Skip()` does the same for framework and plugin keys, and [services](../Backend/Services/Tools.md) have `this.Skip()`.

### Renamed keys

When a key is renamed, keep the old name as an alias so existing `.env` files keep working. Then run this on each machine to rename them for real:

```bash
./harmony env:migrate
```

The framework's database keys work like this: the older `DATABASE_HOSTNAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD` and `DATABASE_NAME` names still work.

## tirian.json

`tirian.json` also marks the root of the project, so it has to exist even if it only has a name.

```json
{
    "name": "my-site",
    "frontend": { "react": false, "svelte": false },
    "dev": { "port": 8900 },
    "plugins": {
        "deploy": { "repositoryOwner": "me", "repository": "my-site" }
    }
}
```

| Key | What it's for |
| --- | --- |
| `name` | The project name. |
| `frontend.react` | Turns on React [islands](../Frontend/Islands.md). Set by `harmony new --react`. |
| `frontend.svelte` | Turns on Svelte [islands](../Frontend/Islands.md). Set by `harmony new --svelte`. |
| `dev.port` | Port for `harmony dev`, 8900 by default. |
| `plugins.<name>` | Settings for a plugin. Options passed to `$app->Enable()` win over these. See [Plugins](../Backend/Plugins/Index.md). |
| `database.softDelete` | Tables that get soft delete views. See [Database views](../Backend/Database/Views.md). |
| `artifact` | Extra paths to pack into the deploy build, next to `public/dist`. See [Deploy](../Backend/Plugins/Deploy.md). |
| `after_deploy` | Shell commands to run at the end of a deploy, use a [deploy task](Harmony/Tasks.md#on-every-deploy) for PHP. See [Deploy](../Backend/Plugins/Deploy.md). |

Read your own values with `Tirian\Config\Project::Json("some.dotted.path", $default)`.
