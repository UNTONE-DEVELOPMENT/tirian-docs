---
title: Data controllers
order: 4
---

If something has a table, it has a data controller, and the queries for that table live in there. [Api routes](../Routing/Api.md), views and tasks all go through it.

```php
// site/DataControllers/Notes.php
<?php
namespace Site\DataControllers;

use Tirian\API\Response;
use Tirian\Data\DataController;
use Tirian\Database\Connection;
use Tirian\Plugins\Session\Session;

class Notes extends DataController
{
    static function GetFor($userId)
    {
        $notes = Connection::execSelect("SELECT ID, Body FROM Notes WHERE User_ID = ?", "i", [$userId]);
        return new Response(true, "", $notes);
    }

    static function Create($data)
    {
        $body = trim($data["Body"] ?? "");
        if ($body == "") {
            return Response::UserError("Write something first");
        }
        Connection::execOperation("INSERT INTO Notes (User_ID, Body) VALUES (?, ?)", "is", [Session::UserID(), $body]);
        return new Response(true);
    }

    static function Delete($id)
    {
        Connection::execOperation("DELETE FROM Notes WHERE ID = ? AND User_ID = ?", "ii", [$id, Session::UserID()]);
        return new Response(true);
    }
}
```

Classes can be in folders, `site/DataControllers/Profiles/Banners.php` is `Site\DataControllers\Profiles\Banners`.

## The methods

These have the same name in every data controller:

| Method | What it's for |
| --- | --- |
| `Get($id)` | One of them. |
| `GetMany($ids)` | id => row, the ones that aren't there are left out. |
| `GetAll()` | All of them. |
| `GetFor($id)` | The ones that belong to something, like a user's notes. |
| `Create($data)` | A new one. `$data` has the column names as keys. |
| `Edit($id, $data)` | Changes one. |
| `Delete($id)` | Really deletes one. |
| `SoftDelete($id)` | Marks one as deleted. The `Get` methods act like it's gone. |

Write the ones you need, the rest throw when something calls them. PHP checks that the arguments fit, so your own ones can only come after these and need a default: `Get($id, $gamemode = "")`.

Anything else a table needs can have its own name and return what it wants, like an `UnreadCount($userId)`.

## Always a Response

The methods above always return a [`Response`](../Routing/Api.md#returning-things), so whatever calls them knows if it worked and why not:

```php
$note = Notes::Get($id);
if (!$note->success) {
    return 404;
}
echo $note->content["Body"];
```

> [!WARNING]
> `content` is an empty array when it didn't work, so check `success` before using it.

## Scrubbing a user

A data controller with things that belong to users can have a `ScrubUser`, which removes every mention of one:

```php
static function ScrubUser($userId)
{
    Connection::execOperation("DELETE FROM Notes WHERE User_ID = ?", "i", [$userId]);
}
```

`./harmony user:scrub <user id>` calls it on every data controller, plugins included, so that user is like someone who's never been there. It only runs with `DEV=true`, and either everything goes or nothing does.

Afterwards it lists every column ending in `User_ID` that still has the id in it, which is how you find a table you forgot. Some are fine to leave, like who got something first.

Only the database can be rolled back, so if a `ScrubUser` deletes files too, do that last.
