---
title: Database
order: 20
description: Connections, queries and caching.
---

Tirian talks to MySQL or MariaDB with raw SQL through `Tirian\Database\Connection`. There's no ORM and no query builder, you write the query yourself, in a [data controller](DataControllers.md).

## Connecting

Set these in `.env`:

```bash
DB_HOST=127.0.0.1
DB_USER=site
DB_PASS=secret
DB_NAME=site
```

The connection opens on the first query, is persistent, and uses `utf8mb4`. If the server goes away mid request (a long idle task, a restart), the query is retried once on a new connection. Failed queries throw.

## Queries

```php
use Tirian\Database\Connection;

$notes = Connection::execSelect(
    "SELECT ID, Body FROM Notes WHERE User_ID = ? ORDER BY ID DESC",
    "i",
    [Session::UserID()]
);

foreach ($notes as $note) {
    echo e($note["Body"]);
}
```

The second argument is the mysqli type string, one letter per `?`: `i` int, `d` float, `s` string, `b` blob.

| Method | What it does |
| --- | --- |
| `execSelect($query, $types, $values, $cacheKey = "", $cacheLength = 0)` | Rows as an array of associative arrays. |
| `execSimpleSelect($query, $cacheKey = "", $cacheLength = 0)` | The same with no parameters. |
| `advExecSelect($query, $params, $cacheKey = "", $cacheLength = 0)` | The same with names instead of `?`, see [below](#names-instead-of-). |
| `execSelectStream($query, $types, $values, $callback)` | Calls `$callback($row)` for each row without loading them all. Return `false` to stop. |
| `execOperation($query, $types, $values)` | `INSERT`, `UPDATE`, `DELETE` and so on. |
| `execSimpleOperation($query)` | The same with no parameters. |
| `insert($table, $data)` | Inserts a row from a column => value array, types are worked out from the values. |
| `getLastInsertId()` | The id of the last insert. |
| `getConnection()` | The raw `mysqli` object, for anything else. |

```php
Connection::insert("Notes", [
    "User_ID" => Session::UserID(),
    "Body" => $body,
    "Date" => date("Y-m-d H:i:s"),
]);
$id = Connection::getLastInsertId();

Connection::execOperation("DELETE FROM Notes WHERE ID = ? AND User_ID = ?", "ii", [$id, Session::UserID()]);
```

Streaming is for exports and tasks that walk big tables:

```php
Connection::execSelectStream("SELECT * FROM Logs", "", [], function ($row) {
    fwrite(STDOUT, json_encode($row) . "\n");
});
```

### Names instead of ?

When a query is put together from pieces, keeping the `?` in the right order gets hard. `advExecSelect` takes names, in any order and as often as you like:

```php
$notes = Connection::advExecSelect(
    "SELECT * FROM Notes WHERE User_ID = :user AND (Creator = :user OR Status = :status)",
    [":status" => 2, ":user" => Session::UserID()]
);
```

Types are worked out from the values, so turn numbers from a request into an `(int)` first.

## Caching

With the [Memcache plugin](../Plugins/Memcache.md) on, selects can be cached by passing a key and a length in seconds:

```php
$top = Connection::execSelect("SELECT * FROM Scores ORDER BY Score DESC LIMIT ?", "i", [10], "top_scores", 60);
```

The parameter values are part of the cache key, so the same query with different values is cached separately. Pass `null` as the key to build one from the query itself. Without the plugin the cache arguments do nothing and every query hits the database.

## Timings

In dev every query shows up in the [dev menu](../../Guide/DebugPanel.md) with how long it took and the SQL.

## Next

- [Migrations](Migrations.md) for changing the schema.
- [Database views](Views.md) for views defined in code.
- [Data controllers](DataControllers.md) for where a site's queries go.
