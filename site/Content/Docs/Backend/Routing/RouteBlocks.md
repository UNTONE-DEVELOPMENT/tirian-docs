---
title: Route blocks
order: 2
---

A route block is a small header at the top of a view. It holds the things that have to happen before the page runs: checking the method, rate limiting, requiring a login, setting cache headers. [Api routes](Api.md) have the same keys in their attribute.

```php
<$route
rateLimit 20, 60
requireLogin
$>
<?php
use Tirian\Frontend\View;

View::Layout("Base");
?>

<h1>Notes</h1>
```

## What `<$route` and `$>` are

The block isn't PHP. To PHP, everything before the first `<?php` is just text the file outputs, so on its own the block would end up printed at the top of the page. `<$route` and `$>` are markers Tirian looks for instead, picked so they can't be mistaken for PHP or HTML.

When a request comes in, Tirian:

1. reads the file as text and finds the block between `<$route` and `$>`,
2. parses each line into a key and its arguments, and runs the matching [route extensions](#writing-your-own),
3. includes the file like normal, so opcache still works,
4. cuts the block, and the newline after `$>`, off the front of the output.

So the page never sees the block, and if any key stops the request (a failed login check, a rate limit), the PHP in the file never runs at all.

Layouts, titles and queries stay in PHP. The block is only for what has to happen before the page runs.

## Syntax

- The block must be the very first bytes of the file. No whitespace, no BOM, no `<?php` before it, or you get an error.
- It starts with `<$route` and ends with `$>`.
- One key per line, optionally followed by comma separated arguments: `rateLimit 20, 60`.
- Whole numbers become ints, everything else is a string. Quotes around a string are dropped.
- An unknown key is an error, not something that gets skipped.

Run `./harmony routes` to see the keys on every route. Since it loads every block, it's also a quick way to check that none of them are broken.

## Built in keys

| Key | Arguments | What it does |
| --- | --- | --- |
| `method` | methods | Only lets these methods through, anything else gets a 405. `HEAD` counts as `GET`. |
| `rateLimit` | count, seconds, bucket (optional) | Allows `count` requests per IP every `seconds`, then sends a 429 with `Retry-After`. The bucket defaults to the route, so give two routes the same bucket name to share a limit. |
| `cors` | `*` or origins | Lets other sites' JS read the response, and answers their preflight requests. See [below](#letting-other-sites-in). |
| `cache` | seconds | Sends `Cache-Control: public, max-age=...` and `Expires`. |
| `permission` | permission, `unlessBlocked` (optional) | Only lets in users with this [permission](../Permissions.md#on-a-route), or with `unlessBlocked` everyone logged in it isn't blocked for. Needs the Session plugin. |

The [Session plugin](../Plugins/Session.md) adds these:

| Key | Arguments | What it does |
| --- | --- | --- |
| `requireLogin` | none | Logged out users get sent to `/login` (and back to this page after), api routes get a 401. |
| `csrf` | none | Checks the `X-CSRF-Token` header against the session. Requests using a bearer token skip it. |
| `sameOrigin` | none | For anything but `GET`, `HEAD` and `OPTIONS`, the `Origin` or `Referer` has to be this site. |
| `noSession` | none | The page never starts a session, so it sends no cookie and can be cached. |

## Letting other sites in

Browsers don't let one site's JS read another's responses unless it says that's fine. `cors *` allows everyone, `cors https://example.com, https://other.com` only those:

```php
#[API(method: "GET|POST", path: "me", route: ["noSession", "cors" => ["*"]])]
```

Cookies are never sent along, so what's behind it should use a bearer token. Routes without the key answer a preflight request with a 405.

## Run order

Keys don't run in the order you write them. Each extension says what it runs before or after, and Tirian sorts them:

- `cors` runs first, so the other site can read errors too.
- `method`, `rateLimit` and `noSession` run before everything else, so a bad request is turned away before any real work.
- `sameOrigin` runs before `requireLogin` and `csrf`, and `csrf` runs after `requireLogin`. `permission` runs after all three.
- `cache` runs after everything else.

If two extensions end up needing to run before each other, you get an error naming them.

## Where blocks apply

- Views: the block at the top of the file.
- [Content views](ContentViews.md): the block in the wrapper view applies to every page it renders. The docs site puts `cache 60` in `*Document.php`, so every page is cached.
- [Api routes](Api.md): there's no file header, so the same keys go in the `route` argument of the attribute, e.g. `route: ["requireLogin", "rateLimit" => [30, 60]]`.

## Writing your own

A route extension is a class in `site/RouteExtensions/` that extends `Tirian\RouteExtension`. It's picked up on its own, keyed by `$key`.

```php
// site/RouteExtensions/PoweredBy.php
<?php
namespace Site\RouteExtensions;

use Tirian\RouteExtension;

class PoweredBy extends RouteExtension
{
    public static $key = "poweredBy";
    public static $after = ["*"];

    function Before($args)
    {
        header("X-Powered-By: " . $args[0]);
    }
}
```

```php
<$route
poweredBy tirian
$>
```

| Member | What it's for |
| --- | --- |
| `static $key` | The name used in blocks and attributes. |
| `static $before` | Keys this runs before. `"*"` means before everything that doesn't also say `"*"`. |
| `static $after` | Keys this runs after, same rules. |
| `Parse($args)` | Optional. Runs when the block is loaded, throw here if the arguments are wrong. |
| `Before($args)` | Runs before the page. Throw a `ViewStop` to stop the request. |

Naming another key directly in `$before` or `$after` always beats a `"*"` rule.

To stop a request from an extension, throw a `ViewStop`:

```php
throw ViewStop::Message(403, "no_permission");   // json on api routes, text elsewhere
throw new ViewStop(302, "/login");                // redirect
```

On api routes the built in keys also send an [alert](Api.md#alerts), so the visitor gets told what's wrong. Yours can do the same with the fourth argument:

```php
throw ViewStop::Message(403, "Only supporters can do this", [], "needs_supporter");
```

A site extension with the same `$key` as a built in one replaces it.
