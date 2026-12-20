---
title: Routing
order: 10
description: How files become routes.
---

There's no route table to write. Tirian builds the routes from the files in your site each request, from five places:

| Source | Method | Example file | Route |
| --- | --- | --- | --- |
| [Views](/routing/views) | GET, HEAD | `app/views/about.php` | `/about` |
| [Api files](/routing/api) | POST | `app/api/notes/add.php` | `/api/notes/add` |
| [Data controllers](/routing/api) | from the attribute | `src/DataControllers/Notes.php` | `/api/notes/...` |
| [Content views](/routing/content-views) | GET, HEAD | `app/docs/intro.md` | `/intro` |
| Plugins | any | added in code | e.g. the deploy webhook |

Run `./harmony routes` to list every route with its method, type, file and [route block](/routing/route-blocks) keys.

## File names

Folders and dots both become slashes, and `index` is its folder:

| File | Route |
| --- | --- |
| `app/views/index.php` | `/` |
| `app/views/about.php` | `/about` |
| `app/views/blog/index.php` | `/blog` |
| `app/views/blog/archive.php` | `/blog/archive` |
| `app/views/blog.archive.php` | `/blog/archive` |
| `app/views/item.{id}.php` | `/item/{id}` |
| `app/views/*404.php` | not routed |

Api files work the same way, with `/api` in front.

Any part of a name that starts with `*` is never routed. That's how you keep error pages and wrapper views next to normal views without anyone being able to visit them.

## Parameters

A `{name}` part matches one path segment. The values end up in `Routing::$arguments` by name:

```php
// app/views/item.{id}.php
<?php
use Tirian\Routing;

$id = Routing::$arguments["id"];
```

Routes without parameters always win over routes with them, so `/user/new` is matched before `/user/{id}` no matter how the files are named.

`Routing::$path` holds the pattern that matched (`/item/{id}`), not the real url.

## Request bodies

If a request is sent as `application/json`, its body is decoded and merged into `$_POST` and `$_REQUEST`, so api code reads JSON and form posts the same way. Multipart and normal form bodies are left alone.

## Errors and status pages

When nothing matches, Tirian renders `app/views/*404.php` with a 404 status. Any other code works the same way: `*403.php`, `*429.php` and so on. If there's no file for a code, a small built in error page is used.

On `/api/...` routes errors are always JSON instead, like `{"success": false, "message": "not_found"}`.

A view can return a status code to show that page:

```php
<?php
if ($post === null) {
    return 404;
}
```

## Conflicts

If a content file and a view want the same route, Tirian throws instead of picking one. Same for two content files.

## Plugin routes

Plugins add their own routes in `Register()`. This is how the Deploy plugin adds its webhook:

```php
Routing::AddRoute("POST", self::WEBHOOK_PATH, [self::class, "Webhook"], "Deploy plugin webhook");
```

The callable echoes the response. The last argument is only a label for `harmony routes`.
