---
title: ErrorCollector
order: 9
---

The ErrorCollector plugin saves every error that breaks something, and posts it in Discord as it happens. The same error only gets one row and one message, which is updated as it keeps happening.

```php
$app->Enable(Admin::class, ['provider' => AdminAccess::class]);
$app->Enable(ErrorCollector::class);
```

Enable it after the [Admin plugin](Admin.md) to get the Errors page. It works without the admin too, then errors only go to the database and Discord.

It comes with a [service](../Services/Index.md), so afterwards:

```bash
./harmony install
./harmony db:migrate
./harmony services:units   # on the server
```

## Config

| Key | Type | What it's for |
| --- | --- | --- |
| `ERRORS_WEBHOOK` | string | A Discord webhook url. Required, but dev works without one. |

## What it collects

| Kind | What |
| --- | --- |
| PHP | Exceptions that broke a page or an api call, and fatal errors like running out of memory. Warnings that don't break anything aren't in there. |
| JavaScript | Uncaught errors and rejected promises in visitors' browsers. |
| Task | [Tasks](../../Guide/Harmony/Tasks.md) that failed. |
| Service | Everything a [service](../Services/Index.md) prints with `this.Error()`, crashes included. |

There's nothing to add for any of these. The JavaScript part is printed by `View::EmbedTags()`, so it needs to be in your layout. Failed requests from the [request helper](../../Frontend/Requests.md) don't count as JavaScript errors, PHP reports its own side of those.

For something you catch yourself but still want to know about:

```php
use Tirian\Errors;

try {
    ImportScores();
} catch (Throwable $e) {
    Errors::Report($e);
}
```

Each error has its trace, the page, the browser and the user id with it. Function arguments and query strings are left out, since those can have passwords and login codes in them.

## Where the JavaScript really broke

With the plugin on, builds make source maps, so traces point at your own files instead of the built ones. The maps go in `storage/sourcemaps`, never in `public`, so visitors don't get them. They're part of the [deploy build](Deploy.md#the-build).

## Resolved and ignored

Errors start as open. In the admin you can change that:

- **Resolved** errors open again if they come back, with a new message in Discord.
- **Ignored** errors keep being counted, but stay quiet.

An open error that comes back after a day without it gets a new message as well.

## How long things are kept

The newest 50 times an error happened are kept for up to 30 days. Resolved errors go after 90 days.

## How it works

Errors are added to a file in `storage/errors`, and the service saves them to the database from there. That way they're still collected while the database is down.
