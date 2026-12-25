---
title: HealthCheck
order: 10
---

The HealthCheck plugin says so in Discord when a part of the site goes down, and again when it's back. It's mostly for the things nobody notices right away, like a bot that quietly died.

```php
$app->Enable(HealthCheck::class);
```

It's a [service](../Services/Index.md), so run `./harmony install` after enabling it and [set up its unit](../Services/Running.md#on-a-server) on the server with `./harmony services:units`.

## Config

| Key | Type | What it's for |
| --- | --- | --- |
| `HEALTH_WEBHOOK` | string | A Discord webhook url. Required, but dev works without one. It can be the same as [ErrorCollector](ErrorCollector.md)'s. |

## What it checks

| What | When it's a problem |
| --- | --- |
| Services | It isn't running, it keeps crashing, it's stuck, or its own `Check()` says so. |
| Cron | It hasn't run for 3 minutes. Sites that never ran it are skipped. |
| Fast cron | [`cron:fast`](../../Guide/Harmony/Tasks.md#more-than-once-a-minute) stopped, keeps crashing, or was never set up while the site has tasks that need it. |
| Database | It can't be reached, or doesn't answer within 8 seconds. |
| Homepage | `URL` doesn't load, or answers with a 5xx. Skipped during maintenance. |

Something has to be down for 30 seconds before anyone's told, so deploys and restarts stay quiet.

The service can't tell when it's down itself, so `harmony cron` keeps an eye on that one.

## Checking your own service

A bot that lost its connection still looks alive from the outside. Return what's wrong from `Check()`:

```js
async Check() {
    if (this.client.isReady() === false) {
        return "Not connected to Discord.";
    }
    return null;
}
```

It runs every few seconds. The admin's Services page shows it too, without this plugin.
