---
title: Session
order: 1
---

The Session plugin keeps track of who's logged in. That's all it does: it stores a user id against a cookie. The users themselves are yours, in your own table, and your code decides who gets to log in.

```php
$app->Enable(Session::class);
```

It adds the `System_Sessions` table, so run `./harmony db:migrate` after enabling it.

## Using it

```php
use Tirian\Plugins\Session\Session;

if (Session::LoggedIn()) {
    $id = Session::UserID();
}
```

Load the user from your own table with that id. A small class keeps it in one place:

```php
// src/User.php
<?php
namespace App;

use Tirian\Database\Connection;
use Tirian\Plugins\Session\Session;

class User
{
    private static $current = false;

    // the logged in user's row, null when logged out
    static function Current()
    {
        if (self::$current !== false) {
            return self::$current;
        }

        self::$current = null;
        if (!Session::LoggedIn()) {
            return null;
        }

        $rows = Connection::execSelect("SELECT * FROM Users WHERE ID = ?", "i", [Session::UserID()]);
        if (count($rows) > 0) {
            self::$current = $rows[0];
        }
        return self::$current;
    }
}
```

## Logging in and out

```php
Session::Login($userId);
Session::Logout();
```

`Login()` starts a fresh session (any old one is thrown away) and sets the cookie. With the [OAuth login](/plugins/oauth-login) plugin you won't call these yourself.

Nothing happens until something asks. A page that never checks the session never touches the database and never sets a cookie.

## Route keys

| Key | What it does |
| --- | --- |
| `requireLogin` | Logged out visitors are sent to `/login`, and back to the page afterwards. Api routes get a 403 instead. |
| `csrf` | The request needs the right `X-CSRF-Token` header. |
| `sameOrigin` | Anything but `GET`, `HEAD` and `OPTIONS` has to come from this site, judged by `Origin` or `Referer`. |
| `noSession` | The session can't be used on this route, so no cookie is sent and the page can be cached. Using it anyway throws. |

A typical endpoint that changes something:

```php
#[API(method: 'POST', path: 'create', route: ['requireLogin', 'sameOrigin', 'csrf'])]
```

## CSRF

Each session has its own token. `View::EmbedTags()` puts it in a `<meta name="csrf-token">` tag, and the frontend [request helper](/frontend/requests) sends it as `X-CSRF-Token` with every request. You only add `csrf` to the route, there's nothing else to wire up. Read the token yourself with `Session::CsrfToken()`.

## Apps and bearer tokens

The session key can also be sent as `Authorization: Bearer <key>` instead of the cookie, for apps that aren't a browser. Those requests skip the `csrf` check, since a browser can't be tricked into sending that header. `Session::ViaBearer()` tells you which one a request used.

## Sending people back

`requireLogin` remembers the page someone was trying to reach. After logging in, `Session::ReturnPath("/")` gives it back (once) and OAuth login redirects there. You can set it yourself:

```php
Session::RememberPath("/notes");
```

Only plain local paths are kept, never another site and never `/login`, `/oauth` or `/logout`.

## Config

| Key | Type | Default | What it's for |
| --- | --- | --- | --- |
| `SESSION_COOKIE` | string | `session` | Cookie name. |
| `SESSION_LIFETIME` | int | `2592000` | How long a session lasts, in seconds (30 days). |

## Storage

Sessions are rows in `System_Sessions`. The key in the cookie is random and only its SHA-256 hash is stored, so a leaked database can't be used to log in. Each row also has the IP, user agent and dates. Expired rows are cleaned up now and then when someone logs in.

The cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` when the site runs on https.

## Reference

| Method | What it does |
| --- | --- |
| `Session::LoggedIn()` | Whether someone is logged in. |
| `Session::UserID()` | The logged in user's id, or `null`. |
| `Session::Login($id)` | Logs a user in. |
| `Session::Logout()` | Logs out and clears the cookie. |
| `Session::CsrfToken()` | The session's CSRF token, empty when logged out. |
| `Session::ViaBearer()` | Whether this request used a bearer token. |
| `Session::RememberPath($path = null)` | Remembers where to go after logging in, the current page by default. |
| `Session::ReturnPath($default = "/")` | The remembered path, forgotten once read. |
