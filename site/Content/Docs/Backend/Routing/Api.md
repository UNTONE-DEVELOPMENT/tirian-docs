---
title: API and data controllers
order: 3
---

There are two ways to write api endpoints. Both live under `/api` and both answer in the same JSON shape.

| | Api files | Data controllers |
| --- | --- | --- |
| Where | `site/Routes/Api/` | `site/DataControllers/` |
| One route is | a file | a method |
| Method | always POST | set per method |
| Route keys | a [route block](RouteBlocks.md) at the top | the attribute's `route` argument |
| Good for | one off endpoints | a group of endpoints around one thing |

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
| `logged_out` | the `requireLogin` route key | 401 |
| `page_expired` | the `csrf` route key | 403 |
| `rate_limited` | the `rateLimit` route key | 429 |
| `maintenance` | [maintenance mode](../../Guide/Harmony/Maintenance.md) | 503 |

`message` is the text to show. Every alert has a default text, so it can be empty. The route keys, maintenance mode and errors send a short code like `no_permission` there, which gets the default text as well.

Leave the alert out when the page handles it itself, like a login form asking for a 2FA code.

## Returning things

Api files and data controller methods return whatever they want to send:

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

## Api files

A file in `site/Routes/Api/` is a POST route under `/api`, named the same way as [views](Index.md): `site/Routes/Api/Notes/Add.php` is `POST /api/notes/add`.

```php
// site/Routes/Api/Echo.php
<$route
rateLimit 5, 10
$>
<?php
use Tirian\API\Response;

return new Response(true, "", ["you_sent" => $_POST]);
```

JSON bodies are already merged into `$_POST`, so form posts and `fetch` with JSON read the same way.

## Data controllers

A data controller is a class in `site/DataControllers/` with an `#[API]` attribute on each method that should be a route.

```php
// site/DataControllers/Notes.php
<?php
namespace Site\DataControllers;

use Tirian\API\API;
use Tirian\API\DataController;
use Tirian\API\Response;
use Tirian\Database\Connection;
use Tirian\Plugins\Session\Session;

class Notes extends DataController
{
    #[API(method: 'GET', path: 'list', route: ['requireLogin'])]
    function List()
    {
        return Connection::execSelect("SELECT ID, Body FROM Notes WHERE UserID = ?", "i", [Session::UserID()]);
    }

    #[API(method: 'POST', path: '{id}/delete', route: ['requireLogin', 'sameOrigin', 'csrf'])]
    function Delete($id)
    {
        Connection::execOperation("DELETE FROM Notes WHERE ID = ? AND UserID = ?", "ii", [$id, Session::UserID()]);
        return new Response(true);
    }
}
```

That gives `GET /api/notes/list` and `POST /api/notes/{id}/delete`.

### Paths

The class name becomes the start of the path, snake_cased like every other route: `Notes` is `/api/notes`, `PortfolioItem` is `/api/portfolio_item`. The attribute's `path` is added after it.

`{name}` parts in the path are passed to the method as arguments, in order. They're in `Routing::$arguments` too. `{name*}` at the end takes [the rest of the url](Index.md#the-rest-of-the-url).

### The attribute

```php
#[API(method: 'POST', path: '', route: [])]
```

| Argument | Default | What it does |
| --- | --- | --- |
| `method` | `POST` | The HTTP method. |
| `path` | `""` | Added after the controller's path. Empty means the controller's path itself. |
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

## Packed responses

Add `compress` to a request (`?compress=1`) and the response is gzipped, with lists of rows packed into a table: the keys once, then each row as a list of values. The request helper unpacks these. It's worth it for long lists, and not much else.
