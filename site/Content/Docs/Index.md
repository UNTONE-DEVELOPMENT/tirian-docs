---
title: Introduction
order: 0
hero: true
description: What Tirian is and what it's for.
---

Tirian is a small PHP framework for server rendered sites. Pages are plain PHP files, routes come from where files live, and everything a normal site needs (sessions, OAuth login, a database, migrations, tasks, a frontend build, deploys) is built in, so a site only writes the code that makes it different.

The rule everything follows: **as little code in the app as possible, as much extendability as possible.** If every site would have to write something to get normal behaviour, it belongs in Tirian.

## What's in it

- **Routing** from files: `site/Routes/Views/About.php` is `/about`, `site/Routes/Api/Notes/Add.php` is `POST /api/notes/add`. See [Routing](Routing/Index.md).
- **Route blocks**, a small header at the top of a file for things like rate limits and login checks. See [Route blocks](Routing/RouteBlocks.md).
- **Plugins** that ship with the framework and are switched on in code: Session, OAuth login, Deploy and Memcache. See [Plugins](Plugins/Index.md).
- **Database** helpers with raw SQL, Phinx migrations and database views. See [Database](Database/Index.md).
- **Harmony**, the command line tool for the dev server, migrations, tasks and deploys. See [Harmony](Harmony/Index.md).
- **A frontend package** (`tirian` on the npm side) with a Vite setup, the D2 DOM helper, a request helper, toasts, overlays and React and Svelte islands. See [Frontend](Frontend/Index.md).

## How it's split up

| Part | What it is |
| --- | --- |
| `tirian/framework` | The composer package. PHP code under the `Tirian\` namespace, plus `vendor/bin/harmony`. |
| `frontend/` in the package | The npm package `tirian`, installed into a site's `frontend/` from `vendor/tirian/framework/frontend`. |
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

> These docs are themselves a Tirian site. Every page is a markdown file in `site/Content/Docs`, served through a [content view](Routing/ContentViews.md).
