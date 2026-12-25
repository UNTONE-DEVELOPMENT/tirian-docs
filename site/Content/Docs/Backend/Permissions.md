---
title: Permissions
order: 1
---

A permission is a name with dots in it, like `medal.edit`. Check one before doing something:

```php
use Tirian\Permissions;

if (Permissions::Has("medal.edit")) {
    // show the edit button
}
```

They're made up as you go, there's no list to add them to. Who has which comes from a provider. The [Roles plugin](Plugins/Roles.md) is one, and you can [write your own](#your-own-provider).

## On a route

```php
<$route
permission medal.edit
$>
```

```php
#[API(method: 'POST', path: 'edit', route: ['sameOrigin', 'csrf', 'permission' => ['medal.edit']])]
```

Logged out visitors get what `requireLogin` does, so you don't need both. Logged in ones without the permission get the 403 page, or a `restricted` [alert](Routing/Api.md#alerts) on api routes.

Some things are for everyone, except people who were banned from them. `unlessBlocked` lets in anyone who's logged in, unless it's blocked for them:

```php
#[API(method: 'POST', path: 'post', route: ['sameOrigin', 'csrf', 'permission' => ['comment.post', 'unlessBlocked']])]
```

In PHP and JS that's the second argument, what to return when nothing says anything about the permission:

```php
Permissions::Has("comment.post", true);
```

Logged out visitors get that default too, so check for a login as well.

## In JS

```js
import { HasPermission } from "tirian";

if (HasPermission("medal.edit")) {
    // ...
}
HasPermission("comment.post", true);
```

It gives the same answers as PHP. `View::EmbedTags()` puts what it needs on the page. Only use it to decide what to show, the endpoint has to check too.

The visitor can read their own permissions in the page's source, blocked ones included.

## Matching

| Someone with | Can do | Can't do |
| --- | --- | --- |
| `medal.edit` | `medal.edit`, `medal` | `medal.delete`, `medal.edit.name` |
| `medal.*` | `medal.edit`, `medal.edit.name`, `medal` | `comment.edit` |
| `*.delete` | `medal.delete`, `comment.delete` | `comment.edit` |
| `*.*` | everything | |

A `*` is one part, or everything below it when it's last. A permission also counts for what's above it, so `Has("medal")` asks if someone can do anything with medals.

Permissions can be blocked too, with the same matching. A block wins over anything that allows it, unless both come from the same role: a role that blocks `*.*` and allows `*.delete` can only delete. That goes for what's above it as well, so blocking `comment.post` makes `Has("comment")` false.

## Your own provider

```php
// app/StaffPermissions.php
<?php
namespace App;

use Tirian\Database\Connection;
use Tirian\PermissionProvider;

class StaffPermissions extends PermissionProvider
{
    function For($userId)
    {
        $rows = Connection::execSelect("SELECT Is_Staff FROM Users WHERE ID = ?", "i", [$userId]);
        if (count($rows) == 0 || $rows[0]["Is_Staff"] != 1) {
            return [];
        }
        return [
            ["Allowed" => ["medal.*", "comment.delete"], "Blocked" => []],
        ];
    }
}
```

```php
// boot.php
Permissions::AddProvider(new StaffPermissions());
```

Each group in the list is like a role, its `Allowed` makes holes in its own `Blocked`. You can add several providers, next to the Roles plugin too, and their groups are put together.

A provider is asked once per user per request, and nothing is kept after that. If you change what someone can do and check it again in the same request, call `Permissions::Forget($userId)` in between.

## Reference

| Method | What it does |
| --- | --- |
| `Permissions::Has($permission, $default = false, $userId = null)` | Whether a user can do something, the logged in one by default. That needs the [Session plugin](Plugins/Session.md). |
| `Permissions::Granted($permission, $userId)` | Whether any group of a user allows something, even if it's blocked for them right now. For who someone is, like a moderator who's muted. Never use it to let someone do something. |
| `Permissions::AddProvider($provider)` | Adds a provider. |
| `Permissions::Forget($userId)` | Asks the providers again the next time. |

Without any provider, `Has()` and the `permission` key throw an error.
