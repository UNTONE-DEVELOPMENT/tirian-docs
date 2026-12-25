---
title: OAuth login
order: 2
---

The OAuth login plugin logs people in through UNTONE ID or osu!. It handles the redirects and token exchange, then hands you the account and lets you decide what to do with it.

```php
$app->Enable(Session::class);
$app->Enable(OauthLogin::class, [
    'provider' => 'untone',
    'on_login' => [Auth::class, 'OnLogin'],
]);
```

It needs the [Session](Session.md) plugin, enabled before it.

## Options

| Option | What it's for |
| --- | --- |
| `provider` | `untone` or `osu`. |
| `on_login` | Called with the account after a successful login. Returns the local user id. |
| `urls` | Optional. Overrides the provider's `authorize`, `token` or `me` urls. |

## .env

```bash
URL=https://example.com
OAUTH_CLIENT_ID=
OAUTH_CLIENT_SECRET=
OAUTH_UNTONE_URL=https://untone.org
```

| Key | What it's for |
| --- | --- |
| `OAUTH_CLIENT_ID` | The OAuth client id. Required. |
| `OAUTH_CLIENT_SECRET` | The OAuth client secret. Required. |
| `OAUTH_UNTONE_URL` | Base url of UNTONE ID. Required when the provider is `untone`. |

`URL` has to be set too: the redirect uri is `URL` plus `/oauth`, so register exactly that with the provider. The older `CLIENT_ID`, `CLIENT_SECRET` and `UNTONE_ID` names still work, see [renamed keys](../../Guide/Configuration.md#renamed-keys).

## Routes

| Route | What it does |
| --- | --- |
| `/login` | Sends the visitor to the provider, and back to the page they were on afterwards. `/login?next=/somewhere` goes there instead. |
| `/oauth` | Where the provider sends them back. Logs them in and redirects. |
| `/logout` | Logs out and goes to `/`. |

`/login` and `/oauth` are rate limited to 30 requests a minute. If someone opens `/login` on a host other than the one in `URL`, they're moved to the right one first, so the login cookie survives the trip.

## Going back to the last page

Every page that's shown is remembered in the `last_path` cookie until the browser closes, so a plain link to `/login` is enough. These don't count:

- views without a layout, like a sitemap or a fragment
- error pages, and pages in an iframe
- the page where people sign up, with the [Registration](Registration.md) plugin
- pages with [`cache`](../Routing/RouteBlocks.md#built-in-keys) or `noSession`, since a cookie would get in the way of caching them

## on_login

This is where the app decides who gets in. It gets the account from the provider:

| Key | What it is |
| --- | --- |
| `provider` | `untone` or `osu`. |
| `id` | The account id at the provider. |
| `username` | The username. |
| `avatar` | The avatar url, empty if the provider has none. |
| `raw` | The provider's whole answer. |
| `token` | The token response, with `access_token`. |

Return the local user id to log them in. The usual thing is to find or create a row in your own users table:

```php
// app/Auth.php
<?php
namespace App;

use Tirian\Database\Connection;

class Auth
{
    // returns the local user id, creating the user on first login
    static function OnLogin($login)
    {
        $users = Connection::execSelect(
            "SELECT ID FROM Users WHERE Provider = ? AND Provider_ID = ?",
            "ss",
            [$login["provider"], (string)$login["id"]]
        );

        if (count($users) > 0) {
            return (int)$users[0]["ID"];
        }

        Connection::insert("Users", [
            "Provider" => $login["provider"],
            "Provider_ID" => (string)$login["id"],
            "Username" => $login["username"],
            "Date" => date("Y-m-d H:i:s"),
        ]);
        return Connection::getLastInsertId();
    }
}
```

What it returns decides what happens next:

| Return | Result |
| --- | --- |
| a user id | Logged in, sent to the last page or `/`. |
| `null` or `false` | Not logged in, a plain "Login failed" page. |
| a `ViewStop` | That's sent instead, e.g. a redirect to a "you're banned" page. |
| a `Response` | Sent as JSON. |

When new people have to pick a handle or something like that first, use the [Registration](Registration.md) plugin.

## When it goes wrong

Every failure ends with a short message instead of an exception page: an expired login (the state check failed), a cancelled login, or a provider that couldn't be reached or answered with something unexpected. Provider errors are written to the PHP error log with the status code.
