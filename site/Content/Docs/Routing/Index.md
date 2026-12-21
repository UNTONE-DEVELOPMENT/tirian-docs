---
title: Routing
order: 10
description: How files become routes.
---

There's no route table to write. Tirian builds the routes from the files in your site each request, from five places:

| Source | Method | Example file | Route |
| --- | --- | --- | --- |
| [Views](Views.md) | GET, HEAD | `site/Routes/Views/About.php` | `/about` |
| [Api files](Api.md) | POST | `site/Routes/Api/Notes/Add.php` | `/api/notes/add` |
| [Data controllers](Api.md) | from the attribute | `site/Routes/DataControllers/Notes.php` | `/api/notes/...` |
| [Content views](ContentViews.md) | GET, HEAD | `site/Content/Docs/Intro.md` | `/intro` |
| Plugins | any | added in code | e.g. the deploy webhook |

Run `./harmony routes` to list every route with its method, type, file and [route block](RouteBlocks.md) keys.

## File names

Files are PascalCase and routes are snake_case: every new capital starts a new word. Folders and dots both become slashes, and `Index` is its folder:

| File | Route |
| --- | --- |
| `site/Routes/Views/Index.php` | `/` |
| `site/Routes/Views/About.php` | `/about` |
| `site/Routes/Views/Blog/Index.php` | `/blog` |
| `site/Routes/Views/Blog/Archive.php` | `/blog/archive` |
| `site/Routes/Views/Blog.Archive.php` | `/blog/archive` |
| `site/Routes/Views/GettingStarted.php` | `/getting_started` |
| `site/Routes/Views/Item.{id}.php` | `/item/{id}` |
| `site/Routes/Views/*404.php` | not routed |

Parameters are left as they are, so `{userId}` stays `{userId}`. Api files, data controllers and content files are named the same way, with `/api` in front for the api ones.

Any part of a name that starts with `*` is never routed. That's how you keep error pages and wrapper views next to normal views without anyone being able to visit them.

## Parameters

A `{name}` part matches one path segment. The values end up in `Routing::$arguments` by name:

```php
// site/Routes/Views/Item.{id}.php
<?php
use Tirian\Routing;

$id = Routing::$arguments["id"];
```

Routes without parameters always win over routes with them, so `/user/new` is matched before `/user/{id}` no matter how the files are named.

`Routing::$path` holds the pattern that matched (`/item/{id}`), not the real url.

## Request bodies

If a request is sent as `application/json`, its body is decoded and merged into `$_POST` and `$_REQUEST`, so api code reads JSON and form posts the same way. Multipart and normal form bodies are left alone.

## Errors and status pages

When nothing matches, Tirian renders `site/Routes/Views/*404.php` with a 404 status. Any other code works the same way: `*403.php`, `*429.php` and so on. If there's no file for a code, a small built in error page is used.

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
