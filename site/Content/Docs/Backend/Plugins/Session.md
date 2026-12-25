---
title: Session
order: 1
---

The Session plugin keeps track of who's logged in. That's all it does: it stores a user id against a cookie. The users themselves are yours, in your own table, and your code decides who gets to log in.

```php
$app->Enable(Session::class);
```

It adds the `Tirian_Sessions` table, so run `./harmony db:migrate` after enabling it.

## Using it

```php
use Tirian\Plugins\Session\Session;

if (Session::LoggedIn()) {
    $id = Session::UserID();
}
```

Load the user from your own table with that id. A small class keeps it in one place:

```php
// app/User.php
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

`Login()` starts a fresh session (the account's old one is thrown away) and sets the cookie. With the [OAuth login](OauthLogin.md) plugin you won't call these yourself.

Nothing happens until something asks. A page that never checks the session never touches the database and never sets a cookie, except for the [last page](OauthLogin.md#going-back-to-the-last-page) with the OAuth login plugin.

## Several accounts at once

By default a browser holds one account, and logging in replaces it. `max_accounts` lets people stay logged into more and switch between them:

```php
$app->Enable(Session::class, ['max_accounts' => 8]);
```

One account is active at a time. `UserID()`, `requireLogin` and `csrf` all go by that one.

```php
if (Session::CanAddAccount($userId)) {
    Session::Login($userId); // the new account becomes active, the others stay
}

Session::Accounts();         // [4, 12], every user id logged in here
Session::SwitchTo(12);       // false when that account isn't logged in here
Session::Logout();           // only the active one, the next one takes over
Session::LogoutAccount(4);
Session::LogoutAll();
```

`Login()` throws when there's no room left, so check `CanAddAccount()` first. OAuth login does that by itself.

Each account has its own CSRF token, so reload the page after switching.

## Where someone is logged in

`Session::Devices()` lists every session of the active user, on any device, last used first. Each has an `ID`, `IP`, `User_Agent`, `Date`, `Last_Used` and `Current` (the one being used right now). Log one of them out with its `ID`:

```php
Session::RevokeDevice($id);
```

## Route keys

| Key | What it does |
| --- | --- |
| `requireLogin` | Logged out visitors are sent to `/login`, and back to the page afterwards. Api routes get a 401 instead. |
| `csrf` | The request needs the right `X-CSRF-Token` header. |
| `sameOrigin` | Anything but `GET`, `HEAD` and `OPTIONS` has to come from this site, judged by `Origin` or `Referer`. |
| `noSession` | The session can't be used on this route, so no cookie is sent and the page can be cached. Using it anyway throws. |

A typical endpoint that changes something:

```php
#[API(method: 'POST', path: 'create', route: ['requireLogin', 'sameOrigin', 'csrf'])]
```

## CSRF

Each session has its own token. `View::EmbedTags()` puts it in a `<meta name="csrf-token">` tag, and the frontend [request helper](../../Frontend/Requests.md) sends it as `X-CSRF-Token` with every request. You only add `csrf` to the route, there's nothing else to wire up. Read the token yourself with `Session::CsrfToken()`.

## Apps and bearer tokens

The session key can also be sent as `Authorization: Bearer <key>` instead of the cookie, for apps that aren't a browser. Those requests skip the `csrf` check, since a browser can't be tricked into sending that header. `Session::ViaBearer()` tells you which one a request used.

## Sending people back

`requireLogin` remembers the page someone was trying to reach. After logging in, `Session::ReturnPath("/")` gives it back (once) and OAuth login redirects there. You can set it yourself:

```php
Session::RememberPath("/notes");
```

It's kept for 10 minutes, a second argument is another number of seconds and `0` is until the browser closes. Only plain local paths are kept, never another site and never `/login`, `/oauth` or `/logout`.

## Config

| Key | Type | Default | What it's for |
| --- | --- | --- | --- |
| `SESSION_COOKIE` | string | `session` | Cookie name. |
| `SESSION_LIFETIME` | int | `2592000` | How long an unused session lasts, in seconds (30 days). Using it starts the time again. |

## Options

| Option | Default | What it's for |
| --- | --- | --- |
| `max_accounts` | `1` | How many accounts one browser can be logged into. |
| `read_cookie` | | For moving an older site over without logging everyone out. Called with the cookie when it isn't in Tirian's format, returns a list of session keys with the active one first. |
| `can_use` | | Called with the user id of every account in the cookie, once per request. Anything but `true` logs that account out of the browser. |

For `read_cookie` to work, the old sessions have to be in `Tirian_Sessions` with `Key` set to the SHA-256 of the old key. Old keys have to be 64 letters and numbers. The cookie is rewritten in the new format the first time it's used.

### Banned users

A session keeps working until it runs out, so checking for a ban when someone logs in isn't enough. `can_use` is asked on every request that uses the session:

```php
$app->Enable(Session::class, ['can_use' => [Auth::class, 'CanUse']]);
```

```php
static function CanUse($userId)
{
    $banned = Connection::execSelect("SELECT ID FROM Users WHERE ID = ? AND Banned = 1", "i", [$userId]);
    return count($banned) == 0;
}
```

It's a query on every one of those requests, so keep it small. Don't use `Session` in there, it's still loading. It doesn't stop someone from logging in again, do that in [`on_login`](OauthLogin.md#on_login).

## Storage

Sessions are rows in `Tirian_Sessions`. The key in the cookie is random and only its SHA-256 hash is stored, so a leaked database can't be used to log in. Each row also has the IP, user agent and dates. Expired rows are cleaned up now and then when someone logs in.

The cookie is `HttpOnly`, `SameSite=Lax`, and `Secure` when the site runs on https.

## Reference

| Method | What it does |
| --- | --- |
| `Session::LoggedIn()` | Whether someone is logged in. |
| `Session::UserID()` | The logged in user's id, or `null`. |
| `Session::Login($id)` | Logs a user in. |
| `Session::Logout()` | Logs out the active account. |
| `Session::LogoutAccount($id)` | Logs out one account of this browser. |
| `Session::LogoutAll()` | Logs out every account of this browser. |
| `Session::Accounts()` | The user ids logged in on this browser. |
| `Session::SwitchTo($id)` | Makes another account active, `false` when it isn't logged in here. |
| `Session::CanAddAccount($id = null)` | Whether another account fits. |
| `Session::MaxAccountCount()` | The `max_accounts` option. |
| `Session::Devices()` | Every session of the active user. |
| `Session::RevokeDevice($id)` | Logs one of them out, `false` for the one in use. |
| `Session::CsrfToken()` | The session's CSRF token, empty when logged out. |
| `Session::ViaBearer()` | Whether this request used a bearer token. |
| `Session::RememberPath($path = null, $seconds = 600)` | Remembers where to go after logging in, the current page by default. |
| `Session::ReturnPath($default = "/")` | The remembered path, forgotten once read. |
