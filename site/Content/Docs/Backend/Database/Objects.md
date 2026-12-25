---
title: Data objects
order: 3
---

A user shows up in a lot of places: as the author of a post, under a comment, in a notification. With a data object a user has the same fields in all of them, so whatever shows one only has to be written once.

```json
{
    "Author_ID": 1,
    "Type": "Artist",
    "Author": { "@obj": "User", "ID": 1, "Handle": "Tanza", "Name": "Tanza" }
}
```

`@obj` says what it is. Things that are only about this one place, like the role on a post, go next to the object and never in it.

## Defining one

A class in `site/Objects/` that extends `Tirian\Objects\DataObject`. `Select()` is its query, and needs an `ID`:

```php
// site/Objects/User.php
<?php
namespace Site\Objects;

use Tirian\Objects\DataObject;

class User extends DataObject
{
    static $view = "Users";

    function Select()
    {
        return "SELECT ID, Handle, Name, Links FROM Users WHERE Deleted IS NULL";
    }

    static function Normalise($users)
    {
        foreach ($users as &$user) {
            $user["Links"] = json_decode($user["Links"], true);
        }
        unset($user);
        return $users;
    }
}
```

The query becomes a database view called `OBJ_` plus `$view`, or plus the class name without one. They're synced together with the other [database views](Views.md), so run `./harmony db:views` after changing a query.

`Normalise` is for what SQL can't do, like JSON columns or pictures. It gets every object that's being loaded in one list, so it only needs one query for all of them. Leave it out if there's nothing to do.

> [!CAUTION]
> Everything in the query ends up in the browser. Name the columns, don't use `SELECT *`.

Leave `GROUP BY` out of these queries, the database would have to go through the whole table each time. Use a subquery in the `SELECT` to count something.

## Using one

Select the ids like you normally would, then let `Objects::Fill` add the objects:

```php
use Site\Objects\User;
use Tirian\Objects\Objects;

$authors = Connection::execSelect("SELECT * FROM Items_Authors WHERE Item_ID = ?", "i", [$post]);
$authors = Objects::Fill($authors, ["Author_ID" => User::class]);
```

`Author_ID` stays, and `Author` is added with the user in it. A column that doesn't end in `_ID` is replaced, so `Creator` becomes the user. It's `null` when the id is empty or whatever it was about is gone.

Every kind of object is one query, no matter how many rows there are. `Objects::FillOne` does the same for a single row.

If you only have ids:

```php
$user = User::Get($id); // null if it isn't there
$users = User::GetMany([1, 2, 3]); // id => user
```

The view is there for sorting or filtering by something in it too:

```sql
SELECT Comments.* FROM Comments JOIN OBJ_Users ON OBJ_Users.ID = Comments.User_ID ORDER BY OBJ_Users.Name
```

## Objects in objects

List the ids that are objects themselves in `$objects`:

```php
class Post extends DataObject
{
    static $objects = ["Creator_ID" => User::class];
}
```

Every post now comes with its `Creator`. They're filled in before `Normalise` runs. Two objects can't have each other in them, that's an error.

## In JavaScript

An object can have its own class, so it can have functions:

```js
import { AddObject } from "tirian/objects";

class User {
    get URL() {
        return "/@" + this.Handle;
    }
}

AddObject("User", User);
```

Do that in `index.js`, before `tirian.Start()`. Everything from `DoRequest`, `PageData` and island props with `"@obj": "User"` in it is then a `User`, at any depth:

```js
const resp = await DoRequest("POST", "/api/post/1/authors");
resp.content[0].Author.URL; // "/@Tanza"
```

Objects without a class stay plain objects. The constructor isn't called, the fields are put on the class directly. A copy made with `{...user}` is a plain object again and loses the functions.

For data from somewhere else, like a websocket, use `ReadObjects(data)` from `tirian/objects`.
