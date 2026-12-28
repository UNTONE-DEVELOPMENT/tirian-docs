---
title: Admin
order: 8
---

The Admin plugin adds `/tirian/admin`, where you can see how the site is doing and do something about it:

| Page | What's there |
| --- | --- |
| Overview | Maintenance mode, cron, tasks, services and disk space at a glance. |
| Tasks | Every [task](../../Guide/Harmony/Tasks.md), when it last ran, its history and output, and a button to run it now. |
| Services | Every [service](../Services/Index.md), whether it's alive, and a button to restart it. |
| Errors | With the [ErrorCollector plugin](ErrorCollector.md) on. |
| Cyclone | With the [CycloneAnalytics plugin](CycloneAnalytics.md) on. |

## Letting yourself in

Tirian doesn't know who your admins are, so you tell it with a provider:

```php
// app/AdminAccess.php
<?php
namespace App;

use Tirian\Plugins\Admin\AdminProvider;

class AdminAccess extends AdminProvider
{
    function CanAccess()
    {
        $user = User::Current();
        return $user !== null && $user["Is_Admin"] == 1;
    }
}
```

```php
$app->Enable(Admin::class, ['provider' => AdminAccess::class]);
```

Only exactly `true` lets someone in. Everyone else gets the same 404 as a page that doesn't exist. It works without the [Session plugin](Session.md) too, for sites with their own login.

Run `./harmony db:migrate` after enabling it. The history comes from the framework's own task tables.

## Maintenance mode

The admin keeps working while [maintenance mode](../../Guide/Harmony/Maintenance.md) is on, so you can turn it off from there.

## Restarting services

Restarting makes the service stop cleanly, and systemd starts it again. In dev there's no systemd, `./harmony dev` restarts services when their files change instead.

## Your own pages

A page is a normal view with the `tirianAdmin` route key and the `TirianAdmin` layout. `Admin::AddPage()` puts it in the sidebar:

```php
// boot.php
Admin::AddPage("Reports", "/admin/reports");
```

```php
// site/Routes/Views/Admin/Reports.php
<$route
tirianAdmin
$>
<?php
use Tirian\Frontend\View;

View::Layout("TirianAdmin");
?>

<p>Nothing reported today.</p>
```

The layout loads the admin's own JS and CSS and the page's [script](../../Frontend/Index.md#page-scripts), but not your `index.js`. A script that uses `D2.IconButton` or `ModalIcon` has to import its [icon pack](../../Frontend/Icons.md) itself.

`tirianAdmin` works on api routes as well. It checks that the request comes from the site itself, so there's no need for `sameOrigin` next to it.
