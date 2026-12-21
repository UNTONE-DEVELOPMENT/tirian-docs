---
title: Tasks and cron
order: 1
---

A task is a piece of work that runs outside a request: cleanup, imports, sending emails, filling a new column. Tasks can be run by hand, on a schedule, or from a migration.

## Writing one

A class in `site/Tasks/` that extends `Tirian\Task`:

```php
// site/Tasks/CleanOldNotes.php
<?php
namespace Site\Tasks;

use Tirian\Database\Connection;
use Tirian\Task;

class CleanOldNotes extends Task
{
    // once a day
    public $frequency = 86400;

    function Run()
    {
        Connection::execSimpleOperation("DELETE FROM Notes WHERE Date < NOW() - INTERVAL 1 YEAR");
        $this->Log("Cleaned old notes");
    }
}
```

`$this->Log()` prints a line tagged with the task's name in its own colour, which keeps output readable when several tasks run in one go.

Throw to fail. The task is marked as failed and the error and trace are printed.

## Names and folders

Subfolders become dots in the name. Use them to group tasks, like one off jobs in `Single/`:

| File | Name | Class |
| --- | --- | --- |
| `site/Tasks/CleanOldNotes.php` | `CleanOldNotes` | `Site\Tasks\CleanOldNotes` |
| `site/Tasks/Single/SplitNames.php` | `Single.SplitNames` | `Site\Tasks\Single\SplitNames` |

## Running them

```bash
./harmony task                     # list every task
./harmony task CleanOldNotes       # run one
./harmony task Single.SplitNames
```

From a migration whose class extends `Tirian\Database\Migration`, `$this->Task("Single.SplitNames")` runs it inline. See [Migrations](../Database/Migrations.md#running-a-task-from-a-migration).

## Scheduling

Set `$frequency` to the number of seconds between runs. Tasks with `null` (the default) only run when called.

`./harmony cron` runs every scheduled task that's due. Run it every minute and each task runs on its own schedule. `cron:units` prints a systemd service and timer that do that, filled in for this site:

```bash
./harmony cron:units
```

```ini
# /etc/systemd/system/my-site-cron.service
[Service]
Type=oneshot
WorkingDirectory=/var/www/my-site
ExecStart=/usr/bin/php /var/www/my-site/harmony cron

# /etc/systemd/system/my-site-cron.timer
[Timer]
OnCalendar=*-*-* *:*:00
Persistent=true
```

Save both files, then `systemctl daemon-reload && systemctl enable --now my-site-cron.timer`.

If a task is still running when its next turn comes, that turn is skipped instead of running it twice. `cron` exits with `1` if any task failed.

## Tracking

Every run is recorded in `System_Tasks`: the task's name, frequency, when it last ran, and whether it's `running`, `success` or `failed`. This table is how `cron` knows what's due, and it's a quick way to see if something's been failing.
