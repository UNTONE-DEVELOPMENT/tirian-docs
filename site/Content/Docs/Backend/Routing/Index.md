---
title: Routing
order: 10
description: How files become routes.
---

There's no route table to write. Tirian builds the routes from the files in your site each request, from seven places:

| Source | Method | Example file | Route |
| --- | --- | --- | --- |
| [Views](Views.md) | GET, HEAD | `site/Routes/Views/About.php` | `/about` |
| [Api routes](Api.md) | from the attribute | `site/Routes/Api/Notes.php` | `/api/notes/...` |
| [Content views](ContentViews.md) | GET, HEAD | `site/Content/Docs/Intro.md` | `/intro` |
| Plugins | any | added in code | e.g. the deploy webhook |
| [Service worker](../../Frontend/ServiceWorkers.md) | GET, HEAD | `frontend/src/sw.js` | `/sw.js` |
| [Redirects](#redirects) | GET, HEAD | added in `boot.php` | `/home` |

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
| `site/Routes/Views/Wiki/{path*}.php` | `/wiki/{path*}` |
| `site/Routes/Views/Sitemap[.]xml.php` | `/sitemap.xml` |
| `site/Routes/Views/*404.php` | not routed |

Parameters are left as they are, so `{userId}` stays `{userId}`. Api routes and content files are named the same way, with `/api` in front for the api ones.

For a real dot in the url, write it as `[.]`. It works in folder names too, so `site/Routes/Views/[.]well-known/openid-configuration.php` is `/.well-known/openid-configuration`. Content files don't need it, dots in their names are already just dots.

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

### The rest of the url

`{name*}` matches everything that's left, slashes included. It has to be the last part:

| File | Matches |
| --- | --- |
| `site/Routes/Views/Wiki/Index.php` | `/wiki` |
| `site/Routes/Views/Wiki/{path*}.php` | `/wiki/a`, `/wiki/a/b/c` |

On `/wiki/a/b/c`, `Routing::$arguments["path"]` is `a/b/c`. This works in views and api paths.

These are tried after every other route, so `/wiki/{a}/{b}` wins over `/wiki/{path*}`. Between two of them, the one with more fixed text wins.

The value is already url decoded and can have anything in it, `..` included.

> [!WARNING]
> Never use it as a file path without checking it first.

Shells treat `*` and `[ ]` specially, so put quotes around these file names on the command line.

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

## Redirects

For addresses that moved, add a redirect in `boot.php`:

```php
use Tirian\Routing;

Routing::AddRedirect("/home", "/");
Routing::AddRedirect("/user/{id}", "/profiles/{id}", 301);
```

`{name}` parts are filled in, and the query string goes along. The status is 302 unless you give another one.

When where to go has to be looked up, give it a function. It gets the `{name}` values in order and returns the url, or `null` for a 404:

```php
Routing::AddRedirect("/p/{key}", function ($key) {
    $post = Blog::ByKey($key);
    if ($post === null) {
        return null;
    }
    return "/blog/" . rawurlencode($post["Slug"]);
});
```

A function has to add the query string itself. If a view has the same route, the view wins.

## Other hosts

A site can answer on more domains than its own, like a subdomain for every shop. Add them in `boot.php`:

```php
Routing::AddHost("{shop}.example.com", "Shop", ["/api/search"]);
```

That host then only has the routes in `site/Routes/Hosts/Shop/`, which has its own `Views` and `Api` folders:

| File | Route |
| --- | --- |
| `site/Routes/Hosts/Shop/Views/Index.php` | `tanza.example.com/` |
| `site/Routes/Hosts/Shop/Views/Item/{id}.php` | `tanza.example.com/item/5` |
| `site/Routes/Hosts/Shop/Api/Cart.php` | `tanza.example.com/api/cart` |

Nothing else of the site is there: no login, no api routes, no plugin pages. The third argument lists the routes of the site it should have too, written like `./harmony routes` shows them.

- The first argument can be a list, like `["example.com", "{shop}.example.com"]`. `{name}` is one part of the host, and ports don't count.
- `Routing::$hostArguments["shop"]` has the `{name}` parts, `Routing::$host` is the name (`Shop`), or `null` on the site itself.
- The host in `URL` is always the site, whatever the patterns say.
- Layouts and partials are shared. `Views/*404.php` in the host's folder is its own 404 page, without one it's the site's.
- Views are named after the host, so `Views/Index.php` has the script `JS/Views/Shop.Index.js`.
- Relative links and `Embed::Absolute()` don't know about each other: a link to the site needs the full `URL`.
- The [session](../Plugins/Session.md) cookie is only for the site's own domain, so everyone is logged out there.

The web server has to send those domains to the same `public/`, with a certificate for them.

## Conflicts

If a content file and a view want the same route, Tirian throws instead of picking one. Same for two content files.

## Plugin routes

Plugins add their own routes in `Register()`. This is how the Deploy plugin adds its webhook:

```php
Routing::AddRoute("POST", self::WEBHOOK_PATH, [self::class, "Webhook"], "Deploy plugin webhook");
```

The callable echoes the response. The last argument is only a label for `harmony routes`. The path can have `{name}` and `{name*}` in it, but it isn't a regex: something like `(.*)` throws an error.

Sites don't need this, a file name can make any route.
