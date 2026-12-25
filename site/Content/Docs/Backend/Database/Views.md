---
title: Database views
order: 2
---

Database views are defined in PHP and created by Tirian, so they live in the repository with the rest of the code instead of only in the database. They're synced every time `db:migrate` runs, or on their own with:

```bash
./harmony db:views
```

## Defining one

A class in `site/Database/Views/` that extends `Tirian\Database\View` and returns its query from `Select()`:

```php
// site/Database/Views/NoteCounts.php
<?php
namespace Site\Database\Views;

use Tirian\Database\View;

class NoteCounts extends View
{
    function Select()
    {
        return "SELECT User_ID, COUNT(*) AS Notes FROM Notes GROUP BY User_ID";
    }
}
```

That creates `DYN_NoteCounts`. Every view is named `DYN_` plus its class name, so they're easy to tell apart from tables.

```php
$counts = Connection::execSimpleSelect("SELECT * FROM DYN_NoteCounts");
```

These are database views, not page [views](../Routing/Views.md). The folder is `site/Database/Views/`, the page ones are in `site/Routes/Views/`.

## Views that use other views

If a view selects from another view, list it in `$requires` so it's created first:

```php
class ActiveWriters extends View
{
    public $requires = ["NoteCounts"];

    function Select()
    {
        return "SELECT * FROM DYN_NoteCounts WHERE Notes > 10";
    }
}
```

A view that requires one that doesn't exist, or two views that require each other, is an error.

## Soft delete views

For tables where rows are marked as deleted instead of removed, list them in `tirian.json`:

```json
{
    "database": {
        "softDelete": ["Notes", "Comments"]
    }
}
```

Each one gets an `ACT_` view with only the live rows, `SELECT * FROM Notes WHERE Deleted IS NULL`, so `ACT_Notes` is what you normally query. The table needs a nullable `Deleted` column. These are created before `DYN_` views, so your views can select from them.

## Syncing

Each sync uses `CREATE OR REPLACE VIEW` for every view, then drops any `DYN_`, `ACT_` or `OBJ_` view in the database that no longer has a class or a `softDelete` entry. The `OBJ_` ones come from [data objects](Objects.md). Renaming or deleting a class cleans up after itself.

> [!CAUTION]
> Don't make `DYN_`, `ACT_` or `OBJ_` views by hand, they'll be dropped.
