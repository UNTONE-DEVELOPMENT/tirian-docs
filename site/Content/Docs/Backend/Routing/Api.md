---
title: API
order: 3
---

Api routes are classes in `site/Routes/Api/`. They read the request and hand it to a [data controller](../Database/DataControllers.md), which has the queries. Everything lives under `/api` and answers in the same JSON shape.

## The response shape

Every api route answers with this:

```json
{
    "success": true,
    "message": "",
    "content": {}
}
```

| `success` | Means |
| --- | --- |
| `true` | It worked. |
| `false` | It didn't, `message` says why. |

### Alerts

A response that didn't work can have an `alert` too. It tells the frontend [request helper](../../Frontend/Requests.md#alerts) to deal with it, so the page doesn't have to:

```json
{
    "success": false,
    "alert": "restricted",
    "message": "You can't comment until Friday",
    "content": {}
}
```

| `alert` | Comes from | Status |
| --- | --- | --- |
| `system_error` | anything thrown | 500 |
| `message` | `Response::UserError()` | 200 |
| `restricted` | `Response::Restricted()` | 200 |
| `restricted` | the `sameOrigin` route key | 403 |
| `restricted` | the `permission` route key | 403 |
| `logged_out` | the `requireLogin` route key | 401 |
| `page_expired` | the `csrf` route key | 403 |
| `rate_limited` | the `rateLimit` route key | 429 |
| `maintenance` | [maintenance mode](../../Guide/Harmony/Maintenance.md) | 503 |

`message` is the text to show. Every alert has a default text, so it can be empty. The route keys, maintenance mode and errors send a short code like `no_permission` there, which gets the default text as well.

Leave the alert out when the page handles it itself, like a login form asking for a 2FA code.

## Returning things

A route returns whatever it wants to send. Data controllers return a `Response`, so most of the time that's just passed on:

| Return | Response |
| --- | --- |
| an array | `success: true` with the array as `content` |
| a `Response` | that response |
| a string | sent as is, not wrapped |
| nothing | whatever was echoed, as is |

```php
use Tirian\API\Response;

return ["ID" => 5];                                  // success, content is the array
return new Response(true, "", ["ID" => 5]);          // the same, spelled out
return new Response(false, "not_yours");             // success false
return Response::UserError("Write something first"); // the user gets to see this
return Response::Restricted("Not until Friday");     // the user isn't allowed to
return Response::Alert("needs_supporter");           // your own alert
```

What your own alerts do is up to [the frontend](../../Frontend/Requests.md#alerts).

## Errors

Anything thrown in api code, PHP warnings included, becomes a `system_error` with a 500 instead of a broken page:

```json
{
    "success": false,
    "alert": "system_error",
    "message": "backend_error",
    "content": {
        "errno": 0,
        "errstr": "see the server log",
        "errfile": "",
        "errline": 0
    }
}
```

The error is always written to the PHP error log. With `DEV=true` the response also carries the message, file, line and trace.

Throwing a `ViewStop` still works as it does in views, e.g. `throw ViewStop::Message(403, "no_permission")`. The fourth argument is an alert: `ViewStop::Message(403, "no_permission", [], "restricted")`.

### Endpoints other apps use

Older versions of Tirian had no alerts. They sent `success: -1` for errors, `success: -2` for `UserError()`, a 200 for crashes and a 403 from `requireLogin`. If other apps depend on that, list the paths in `boot.php`, before `new App()`:

```php
use Tirian\API\Response;

Response::WithoutAlerts(["/api/oauth/token", "/api/depot"]);
```

Those paths and everything under them keep the old answers.

## Routes

A class in `site/Routes/Api/` that extends `ApiRoutes`, with an `#[API]` attribute on each method that should be a route.

```php
// site/Routes/Api/Notes.php
<?php
namespace Site\Routes\Api;

use Site\DataControllers;
use Tirian\API\API;
use Tirian\API\ApiRoutes;
use Tirian\Plugins\Session\Session;

class Notes extends ApiRoutes
{
    #[API(method: 'GET', path: 'list', route: ['requireLogin'])]
    function List()
    {
        return DataControllers\Notes::GetFor(Session::UserID());
    }

    #[API(path: 'add', route: ['requireLogin', 'sameOrigin', 'csrf'])]
    function Add()
    {
        return DataControllers\Notes::Create(["Body" => $_POST["body"] ?? ""]);
    }

    #[API(path: '{id}/delete', route: ['requireLogin', 'sameOrigin', 'csrf'])]
    function Delete($id)
    {
        return DataControllers\Notes::Delete($id);
    }
}
```

That gives `GET /api/notes/list`, `POST /api/notes/add` and `POST /api/notes/{id}/delete`.

The routes and the data controller usually have the same name, so import the folder with `use Site\DataControllers;` and write `DataControllers\Notes`.

JSON bodies are already merged into `$_POST`, so form posts and `fetch` with JSON read the same way. Lists and objects are arrays, also when there are [files](../../Frontend/Requests.md#files) next to them.

Anyone can send anything, so check that something is an array (or a string) before using it as one.

### Paths

The class name becomes the start of the path, snake_cased like every other route: `Notes` is `/api/notes`, `PortfolioItem` is `/api/portfolio_item`. The attribute's `path` is added after it.

Folders are part of the path too: `site/Routes/Api/Profiles/Banners.php` is the class `Site\Routes\Api\Profiles\Banners` and starts at `/api/profiles/banners`. It can sit next to a `Profiles.php`.

Set `$path` on the class to start somewhere else, without the `/api`:

```php
class Notes extends ApiRoutes
{
    public static $path = "users/notes"; // /api/users/notes
}
```

More than one class can start at the same path.

`{name}` parts in the path are passed to the method as arguments, in order. They're in `Routing::$arguments` too. `{name*}` at the end takes [the rest of the url](Index.md#the-rest-of-the-url).

### The attribute

```php
#[API(method: 'POST', path: '', route: [])]
```

| Argument | Default | What it does |
| --- | --- | --- |
| `method` | `POST` | The HTTP method. |
| `path` | `""` | Added after the class's path. Empty means the class's path itself. |
| `route` | `[]` | Route block keys. A plain value is a key with no arguments, `key => [args]` passes arguments. |

```php
route: ['requireLogin', 'sameOrigin', 'csrf', 'rateLimit' => [30, 60]]
```

is the same as this route block:

```
<$route
requireLogin
sameOrigin
csrf
rateLimit 30, 60
$>
```

## The old way

Sites from before this have their routes in `site/DataControllers/`, extending `Tirian\API\DataController`, or one file for each route in `site/Routes/Api/`. Both still work until those sites are moved. A class that extends `Tirian\Data\DataController` can't have routes, `#[API]` on it throws.

## Packed responses

Add `compress` to a request (`?compress=1`) and the response is gzipped, with lists of rows packed into a table: the keys once, then each row as a list of values. The request helper unpacks these. It's worth it for long lists, and not much else.
