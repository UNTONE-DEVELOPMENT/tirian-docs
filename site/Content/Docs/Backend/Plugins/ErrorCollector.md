---
title: ErrorCollector
order: 9
---

The ErrorCollector plugin saves every error that breaks something, and posts it in Discord as it happens. The same error only gets one message, which is updated as it keeps happening.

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

In the admin, each time shows the browser and OS, like "Firefox 140, Windows", and an open error counts how often each browser and OS had it. They're worked out from the user agent when you look, not while errors are collected.

## Where the JavaScript really broke

With the plugin on, builds make source maps, so traces point at your own files instead of the built ones. The maps go in `storage/sourcemaps`, never in `public`, so visitors don't get them. They're part of the [deploy build](Deploy.md#the-build).

## Copying an error

The Copy buttons in the admin, in the list and on an open error, copy the newest time it happened with its trace, and the user agents it happened on (the newest 200 different ones).

## Bots

Errors that only bots like Googlebot had stay out of Discord, and don't open a resolved error again. They're still saved, turn off **Hide bots** on the Errors page to see them. Bots are found by their user agent with [isbot](https://github.com/omrilotan/isbot), so one pretending to be a normal browser counts as a person. Command line tools like curl count as bots.

## Resolved and ignored

Errors start as open. In the admin you can change that:

- **Resolved** errors open again if a person gets them again, with a new message in Discord.
- **Ignored** errors keep being counted, but stay quiet.

An open error that comes back after a day without it gets a new message as well.

## How long things are kept

Every single time an error happened is saved and kept for a year. An error goes once it hasn't happened for that long, resolved ones after 90 days.

There's a limit of 100,000 a day for each error, so something stuck in a loop can't fill the database.

## How it works

Errors are added to a file in `storage/errors`, and the service saves them to the database from there. That way they're still collected while the database is down.
