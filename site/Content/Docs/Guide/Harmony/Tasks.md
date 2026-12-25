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

From a migration whose class extends `Tirian\Database\Migration`, `$this->Task("Single.SplitNames")` runs it inline. See [Migrations](../../Backend/Database/Migrations.md#running-a-task-from-a-migration).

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

## On every deploy

Set `$onDeploy` for things that have to match the code, like filling a table from files in the repository:

```php
public $onDeploy = true;
```

[`./harmony deploy`](../../Backend/Plugins/Deploy.md) runs all of them after the migrations, in alphabetical order. When one fails, the deploy fails too. A task can have a `$frequency` as well.

If `cron` is already running one of them, the deploy waits up to 5 minutes for it to finish first. Sites without a database skip deploy tasks.

`./harmony deploy:tasks` runs them by hand.

## More than once a minute

`cron` only starts once a minute, so it skips tasks with a `$frequency` under 60. Those are run by `./harmony cron:fast`, which keeps running and checks every second:

```php
// every 2 seconds
public $frequency = 2;
```

It needs its own systemd service, set up once. As soon as the site has a fast task, `cron:units` prints that one too:

```ini
# /etc/systemd/system/my-site-cron-fast.service
[Unit]
StartLimitIntervalSec=0

[Service]
WorkingDirectory=/var/www/my-site
ExecStart=/usr/bin/php /var/www/my-site/harmony cron:fast
Restart=always
RestartSec=2

[Install]
WantedBy=multi-user.target
```

Save it, then `systemctl daemon-reload && systemctl enable --now my-site-cron-fast.service`. Without it fast tasks never run by themselves. The [admin](../../Backend/Plugins/Admin.md) and `env:check` warn when it isn't running, and the [HealthCheck plugin](../../Backend/Plugins/HealthCheck.md) says so in Discord when it stops or was never set up.

Things to know when writing one:

- **Keep it short.** Fast tasks run one after another, so a slow one holds up the rest. They can't hold up normal tasks, and normal tasks can't hold them up. For long work like converting files, use a [service](../../Backend/Services/Index.md).
- **The process stays alive.** Static variables keep their values between runs, and changes to `.env` need a `systemctl restart`. Deploys restart it by themselves, after the running task is done.
- **Restarting it stops everything it started**, including commands in the background.

If the database goes away it exits, and systemd keeps starting it until the database is back. It also restarts itself when its memory use grows too much.

Nothing runs it in dev, so start `./harmony cron:fast` yourself when you need it.

## Tracking

Every run is recorded in `Tirian_Tasks`: the task's name, frequency, when it last ran, and whether it's `running`, `success` or `failed`. This table is how `cron` knows what's due, and it's a quick way to see if something's been failing.

`Tirian_Task_Runs` keeps every run of the last 30 days with its output, which is what the [admin](../../Backend/Plugins/Admin.md)'s history shows. For tasks under 60 seconds only failed runs are saved, and only the newest 500.
