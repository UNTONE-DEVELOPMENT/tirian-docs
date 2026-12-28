---
title: CycloneAnalytics
order: 16
---

The CycloneAnalytics plugin records which pages and api routes get used, how fast they answer and when they fail, and shows it in the admin. It all happens on your server: there's no JavaScript for visitors to load and nothing is sent to another company.

```php
$app->Enable(Session::class);
$app->Enable(Admin::class, ['provider' => AdminAccess::class]);
$app->Enable(CycloneAnalytics::class);
```

Enable it after the [Session](Session.md) and [Admin](Admin.md) plugins. It works without them too, then nobody counts as logged in and there's no page to look at it on.

Afterwards:

```bash
./harmony db:migrate
```

## What's recorded

Every request to a page or an api route, with:

| What | Notes |
| --- | --- |
| Route | Like `/medals/{medal}`, so all medals count together. Requests that matched nothing are under `Not found`. |
| Path | The address that was asked for, without the query string. |
| Type, method and host | |
| Status and alert | The http status, and the alert of an api response. |
| Duration | From the request coming in until the response was sent. |
| User | The user id, when someone's logged in. |
| Browser, OS and device | From the user agent, which also says whether it's a bot. |
| Country | Only behind Cloudflare, see [countries](#countries). |
| Referrer and source | The other site someone came from (just its host), or the page on your site. |
| Extra | Whatever [you add](#adding-your-own). |

These aren't recorded:

- The admin and everything else under `/tirian`, and its api.
- JavaScript error reports, the service worker and the media proxy.
- `OPTIONS` requests.
- The [page router](PageRouter.md) asking for a page that then has to be loaded normally, so it isn't counted twice.
- Anything during [maintenance mode](../../Guide/Harmony/Maintenance.md).
- What you [ignore](#leaving-things-out) yourself.

Files your web server hands out without PHP never get here, and neither do tasks and Harmony commands.

## Provider

A provider tells Cyclone about your users. Every method is optional, and so is the provider.

```php
// app/Analytics.php
<?php
namespace App;

use Tirian\Plugins\CycloneAnalytics\CycloneProvider;

class Analytics extends CycloneProvider
{
    function Extra()
    {
        return ["theme" => $_COOKIE["theme"] ?? "dark"];
    }

    function UserNames($ids)
    {
        return User::Names($ids);
    }
}
```

```php
$app->Enable(CycloneAnalytics::class, ['provider' => Analytics::class]);
```

| Method | Default | What it's for |
| --- | --- | --- |
| `UserID()` | The [Session](Session.md) user, `null` without that plugin. | Who's making the request. Only needed for your own login. |
| `Extra()` | `[]` | Extra info to save with every request. |
| `UserNames($ids)` | `[]` | Id => name, so the admin can show names instead of ids. |

`UserID()` and `Extra()` run after the response has been sent, so they can't set cookies or start a session. If the session can't be used at that point, like on a `noSession` route, the request is saved without a user.

## Adding your own

Anywhere during a request:

```php
use Tirian\Plugins\CycloneAnalytics\CycloneAnalytics;

CycloneAnalytics::Set("theme", "dark");
```

The name can have letters, numbers and `_`, up to 64 of them. The value has to be a string, number or boolean, anything else throws. `null` takes it out again. When the provider's `Extra()` has the same name, `Set()` wins. You can filter and break down by it in the admin, as `extra.theme`.

## Leaving things out

To skip the current request:

```php
CycloneAnalytics::Ignore();
```

For whole routes there's the `ignore` option. Each entry is matched against both the route and the path, exactly or as a prefix with `*` at the end:

```php
$app->Enable(CycloneAnalytics::class, [
    'ignore' => ['/health', '/internal/*'],
]);
```

`Set()` and `Ignore()` do nothing when the plugin is off, so you don't have to check.

## Config

| Key | Type | What it's for |
| --- | --- | --- |
| `CYCLONE_KEEP_DAYS` | int | Requests older than this many days are deleted, once a day by [cron](../../Guide/Harmony/Tasks.md). Empty keeps them forever. |

## Options

| Option | Default | What it's for |
| --- | --- | --- |
| `provider` | | A class extending `CycloneProvider`. |
| `ignore` | `[]` | Routes and paths not to record. |

## Visitors and privacy

Cyclone never stores IP addresses or query strings, and sets no cookies of its own.

To count visitors it saves a hash. For someone logged in it's made from their user id. For everyone else it's made from their IP, user agent and a random salt that changes every day. Old salts are deleted, so those hashes can't be traced back to anyone, and someone who comes back on another day counts as a new visitor.

It does still save data about people: the user id of logged in visitors, and everything in [what's recorded](#whats-recorded). Say so in your privacy policy. Paths are saved as they are, so if yours have secrets in them, like a password reset token, add those routes to `ignore`. The same goes for what you put in `Set()` and `Extra()`.

[`user:scrub`](../Database/DataControllers.md#scrubbing-a-user) deletes the requests saved with that user id.

## Countries

The country comes from Cloudflare, so the site has to be behind it with **IP Geolocation** switched on (under Network in Cloudflare's dashboard). Without that it's empty.

## The admin page

With the Admin plugin on, it's at `/tirian/admin/cyclone`.

- A time range, from the last hour to everything or your own dates.
- Filters on route, status, user, browser, country, referrer, your extra info and more. Bots are hidden until you turn **Hide bots** off.
- Requests, visitors, errors and response times (median and slowest 5%), each compared with the period before.
- A graph you can split by any of those, drag over it to zoom in.
- When the site is busy by weekday and hour, and how response times are spread.
- A breakdown by any column, click a row to filter on it.
- The requests themselves, newest first.

The filters are in the url, so you can bookmark a view or send it to someone. An error here is a status of 500 or higher, or a `system_error` alert. To see what broke, use [ErrorCollector](ErrorCollector.md).

## How it works

Nothing is saved while the visitor waits: the request is written down with [`App::AfterResponse()`](../Helpers.md#after-the-response), once they have their response. If the database can't be reached, that request is lost and a line goes in PHP's error log.

User agents are read with [device-detector](https://github.com/matomo-org/device-detector), once for each new one. It also decides what's a bot here, and an empty user agent or a tool like curl counts as one.
