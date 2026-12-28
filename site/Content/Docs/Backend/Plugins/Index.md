---
title: Plugins
order: 30
description: Built in plugins and how to enable them.
---

Plugins are the parts of Tirian a site might not want: sessions, login, deploys, storage, an admin. They ship with the framework and are off until you switch them on in `boot.php`.

```php
// boot.php
<?php
require_once __DIR__ . '/vendor/autoload.php';

use App\Auth;
use Tirian\App;
use Tirian\Plugins\OauthLogin\OauthLogin;
use Tirian\Plugins\Session\Session;

$app = new App();
$app->Enable(Session::class);
$app->Enable(OauthLogin::class, [
    'provider' => 'untone',
    'on_login' => [Auth::class, 'OnLogin'],
]);

return $app;
```

Since `boot.php` is shared by the web and Harmony, enabled plugins are there for both: their migrations run with `db:migrate`, their routes show in `harmony routes`, and so on.

| Plugin | Name | What it does |
| --- | --- | --- |
| [Session](Session.md) | `session` | Logged in sessions, CSRF tokens, and the `requireLogin`, `csrf`, `sameOrigin` and `noSession` route keys. |
| [OAuth login](OauthLogin.md) | `oauth` | `/login`, `/oauth` and `/logout` through UNTONE ID or osu!. |
| [Registration](Registration.md) | `registration` | Remembers who's signing up when a first login isn't enough for an account. |
| [Deploy](Deploy.md) | `deploy` | Gets the frontend from GitHub Actions when you deploy, instead of building it on the server. |
| [Memcache](Memcache.md) | `memcache` | Query caching and shared rate limits. |
| [S3](S3.md) | `s3` | Buckets on R2, AWS or any S3 compatible storage. |
| [Media](Media.md) | `media` | Uploaded images, resized by a Bun service, with embed proxying and duplicate hints. |
| [Mail](Mail.md) | `mail` | Sends mail over SMTP. |
| [Admin](Admin.md) | `admin` | `/tirian/admin`, with tasks, services and maintenance mode. |
| [ErrorCollector](ErrorCollector.md) | `errorcollector` | Saves PHP, JavaScript, task and service errors, and posts them in Discord. |
| [CycloneAnalytics](CycloneAnalytics.md) | `cyclone` | Counts visits to pages and api routes on your own server, with graphs and filters in the admin. |
| [Page router](PageRouter.md) | `pagerouter` | Links swap the page without reloading, the layout around it stays. |
| [HealthCheck](HealthCheck.md) | `healthcheck` | Says so in Discord when a service, cron, the database or the homepage goes down. |
| [Roles](Roles.md) | `roles` | Roles for users, and the [permissions](../Permissions.md) that come with them. |
| [Translations](Translations.md) | `translations` | The site in more than one language, from `.po` files, in PHP and JS. |
| [UserText](UserText.md) | `usertext` | Markdown, safe HTML and @mentions for text your users write. |
| [WeblateConnector](WeblateConnector.md) | `weblateconnector` | A translate page next to Weblate, account linking, translator credits and uploading text from the database. |

## Options

`Enable()` takes an array of options. They can also live in `tirian.json` under `plugins.<name>`, which is handy for things that are the same on every machine:

```json
{
    "plugins": {
        "deploy": { "repositoryOwner": "me", "repository": "my-site" }
    }
}
```

Options passed to `Enable()` win over `tirian.json`. Plugins that need secrets define their own `.env` keys, always starting with the plugin's prefix (`SESSION_`, `OAUTH_`, `DEPLOY_`, `ERRORS_`, `CYCLONE_`). They show up in `harmony env:check` like any other key.

A plugin set up in `tirian.json` but never enabled gets a warning in `env:check`.

## Using a plugin that isn't on

Calling into a plugin that isn't enabled throws straight away, telling you what to add to boot:

```
Session plugin not enabled, call $app->Enable(Session::class) in boot
```

## Order

Enable plugins before anything that uses them. OAuth login needs Session, so Session comes first.

Since `boot.php` is plain PHP, you can do whatever you need around the calls: enable a plugin only on some machines, read a value, skip one for a route.

## Overriding plugin pages

Plugins add their pages and route extensions below your site's, so the site always wins. To change what `/login` does, add `site/Routes/Views/Login.php`. To change how `requireLogin` behaves, add a route extension with `$key = "requireLogin"` in `site/RouteExtensions/`.

## How a plugin is built

This is for working on the framework itself, sites don't write plugins. A plugin is a class extending `Tirian\Plugin` in `src/Plugins/<Name>/`:

| Member | What it's for |
| --- | --- |
| `static $name` | Name in `tirian.json`, defaults to the lowercase class name. |
| `static $prefix` | Prefix for its `.env` keys, defaults to the upper case name. |
| `Register()` | Runs once when enabled. Define config keys, add registry roots and routes here. |
| `OnRequest()` | Runs on every web request before routing. Keep it cheap. |
| `OnCron()` | Runs every time `harmony cron` does, before any task. |
| `Option($name, $default)` | Reads an option. |
| `Key(...)` | Defines a config key, same arguments as [app config](../../Guide/Configuration.md#key). |
| `AddRoot($registry, $path, $namespace)` | Adds a folder of views, partials, route extensions, migrations, [services](../Services/Index.md) and so on. |
| `static Instance()` | The enabled instance, throws when the plugin is off. |

A plugin that stores data has a [data controller](../Database/DataControllers.md) in its own `DataControllers/` folder, added with `AddRoot()`. The queries go in there, with a `ScrubUser` when there are user ids in the table. The plugin's class is for setting things up and for what sites call.

Start its name with `Tirian`, like `TirianSessions`. A site's data controller with the same name would replace it.

List the plugin's tables with `Migrations::OwnTables(["Tirian_Sessions"])` in `Register()`, so `db:generate` leaves them out of a site's migrations.
