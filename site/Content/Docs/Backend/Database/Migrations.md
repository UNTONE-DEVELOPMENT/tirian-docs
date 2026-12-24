---
title: Migrations
order: 1
---

Migrations are [Phinx](https://book.cakephp.org/phinx/0/en/migrations.html) migrations. Tirian runs Phinx for you through Harmony, so there's no `phinx.php` and no separate tool to set up.

| Setting | Value |
| --- | --- |
| Site migrations | `site/Database/Migrations/` |
| Seeds | `site/Database/Seeds/` |
| Tracking table | `Tirian_Phinx` |
| Order | by the date in the file name |
| Charset | `utf8mb4`, `utf8mb4_unicode_ci` |

The framework and plugins bring their own migrations (the `Tirian_Tasks` table, the Session plugin's `Tirian_Sessions`), and those run along with yours.

## A migration

Files are named `YYYYMMDDHHMMSS_PascalName.php` and hold one class named after the file. `db:create` and `db:generate` name them this way for you. Tables are built with Phinx's table builder:

```php
// site/Database/Migrations/20261220010000_UsersAndNotes.php
<?php
declare(strict_types=1);

use Phinx\Migration\AbstractMigration;

final class UsersAndNotes extends AbstractMigration
{
    public function up(): void
    {
        $this->table('Notes', ['id' => false, 'primary_key' => ['ID']])
            ->addColumn('ID', 'biginteger', ['null' => false, 'signed' => false, 'identity' => true])
            ->addColumn('User_ID', 'biginteger', ['null' => false, 'signed' => false])
            ->addColumn('Body', 'text', ['null' => false])
            ->addColumn('Date', 'datetime', ['null' => false])
            ->addIndex(['User_ID'], ['name' => 'User_ID'])
            ->create();
    }

    public function down(): void
    {
        $this->table('Notes')->drop()->save();
    }
}
```

Use `change()` instead of `up()` and `down()` when Phinx can work out the reverse on its own.

Tirian's own tables and columns have an underscore between every word, with `ID`, `IP` and `URL` in capitals: `User_ID`, `Last_Used`, `Tirian_Task_Runs`. Yours don't have to match, but it reads better when they do.

Framework and plugin tables start with `Tirian_`. A site's own tables shouldn't.

## Two ways to write one

**By hand.** Make an empty migration and fill it in:

```bash
./harmony db:create AddNotes
```

The name can be written however you like, `add notes` and `add_notes` both become `AddNotes`.

**From the database.** Change the database however you like (a GUI, raw SQL), then let Tirian write the migration:

```bash
./harmony db:generate AddNotes
```

`db:generate` compares the database with `site/Database/Schema.php`, a snapshot of the schema as of the last migration, and writes a migration for the difference. Since the database already has the change, the new migration is marked as ran and the snapshot is updated. Commit both.

Framework and plugin tables are left out of the comparison, so they never end up in your migrations.

## Running them

```bash
./harmony db:migrate
```

Runs every pending migration, then syncs [database views](Views.md). With `--target=<version>` it stops at that migration, with `--dry-run` it only prints what it would do.

With `DEV=true`, `db:migrate` also refreshes `Schema.php` after running, as long as the database had no changes outside migrations beforehand. If it did, the snapshot is left alone and you're told to run `db:generate` first, so nothing you changed by hand gets lost. Outside dev the snapshot is never touched, so a deploy can't leave the server with a changed file.

`./harmony dev` never runs migrations itself. It says in red how many are pending when it starts, and again when a new one shows up.

## Other commands

| Command | What it does |
| --- | --- |
| `db:status` | Lists every migration and whether it ran, then the number pending. |
| `db:rollback` | Rolls back the last migration. Takes `--target=<version>`, `--date=<date>` and `--dry-run`. |
| `db:seed` | Runs every seeder in `site/Database/Seeds/`, or one with `--seed=<Name>`. |
| `db:views` | Syncs database views without migrating. |

## Running a task from a migration

If a migration's class extends `Tirian\Database\Migration` instead of Phinx's `AbstractMigration`, it can run a [task](../../Guide/Harmony/Tasks.md) inline, for things like filling a new column from old data:

```php
<?php
use Tirian\Database\Migration;

final class SplitNames extends Migration
{
    public function up(): void
    {
        $this->table('Users')->addColumn('First_Name', 'string', ['null' => true])->update();
        $this->Task("Single.SplitNames");
    }
}
```

If the task fails, the migration fails.
