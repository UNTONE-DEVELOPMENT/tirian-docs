---
title: Introduction
order: 0
hero: true
description: What Tirian is and what it's for.
---

Tirian is a small PHP framework for server rendered sites. Pages are plain PHP files, routes come from where files live, and everything a normal site needs (sessions, OAuth login, a database, migrations, tasks, a frontend build, deploys) is built in, so a site only writes the code that makes it different.

The rule everything follows: **as little code in the app as possible, as much extendability as possible.** If every site would have to write something to get normal behaviour, it belongs in Tirian.

## What's in it

- **Routing** from files: `site/Routes/Views/About.php` is `/about`, the methods of `site/Routes/Api/Notes.php` are `/api/notes/...`. See [Routing](../Backend/Routing/Index.md).
- **Route blocks**, a small header at the top of a file for things like rate limits and login checks. See [Route blocks](../Backend/Routing/RouteBlocks.md).
- **Plugins** that ship with the framework and are switched on in code: Session, OAuth login, Deploy, Memcache, S3, Media, Mail, an admin, error collecting, roles, health checks, a page router, translations and Weblate. See [Plugins](../Backend/Plugins/Index.md).
- **Database** helpers with raw SQL, Phinx migrations and database views. See [Database](../Backend/Database/Index.md).
- **Harmony**, the command line tool for the dev server, migrations, tasks and deploys. See [Harmony](Harmony/Index.md).
- **Services**, long running Bun processes for things a request can't do: image processing, websockets, bots. See [Services](../Backend/Services/Index.md).
- **A frontend package** (`tirian` on the JS side) with a Vite setup, the D2 DOM helper, a request helper, toasts, overlays and React and Svelte islands. See [Frontend](../Frontend/Index.md).

## How it's split up

| Part | What it is |
| --- | --- |
| `tirian/framework` | The composer package. PHP code under the `Tirian\` namespace, plus `vendor/bin/harmony`. |
| `frontend/` in the package | The JS package `tirian`, a workspace the site's `frontend/` depends on. |
| `services/` in the package | `tirian-services`, the base class and runner for [services](../Backend/Services/Index.md). |
| `testing/` in the package | `tirian-testing`, what a site's [tests](Testing.md) are written with. Only installed when it has any. |
| A site | `site/` holds what Tirian reads (routes, content, migrations, tasks), `app/` holds your own classes under `App\`. |

## A whole site

This is a working site with one page.

```php
// boot.php
<?php
require_once __DIR__ . '/vendor/autoload.php';

use Tirian\App;

$app = new App();

return $app;
```

```php
// site/Routes/Views/Index.php
<?php
use Tirian\Frontend\View;

View::Layout("Base");
?>

<h1>Hello</h1>
```

`public/index.php` and `harmony` both require `boot.php`, so the web and the command line set the app up the same way. [Getting started](GettingStarted.md) makes all of this for you.

## Finding things

The tabs at the top split these docs up. The guide is for setting up and running a site, [Backend](../Backend/Index.md) is what runs on the server, and [Frontend](../Frontend/Index.md) is what runs in the browser.

> [!NOTE]
> These docs are themselves a Tirian site. Every page is a markdown file in `site/Content/Docs`, served through a [content view](../Backend/Routing/ContentViews.md).
