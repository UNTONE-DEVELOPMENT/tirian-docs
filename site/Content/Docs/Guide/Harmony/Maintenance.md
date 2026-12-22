---
title: Maintenance mode
order: 2
---

Maintenance mode takes the site offline for everyone: pages get a "down for maintenance" page and api routes get `{"success": false, "alert": "maintenance", "message": "maintenance"}`, both with a 503 and a `Retry-After` header.

```bash
./harmony down        # on, Retry-After 60
./harmony down 300    # on, Retry-After 300
./harmony up          # off
```

Deploys turn it on by themselves while migrations run. See [Deploy](../../Backend/Plugins/Deploy.md#migrations-during-a-deploy).

## The page

Add `site/Routes/Views/*Maintenance.php` to replace the built in page. It's included on its own, without layouts or route blocks, so make it a complete page.

## Letting some requests through

Call `Maintenance::Bypass()` in `boot.php` to let a request through anyway, for example your own account, so you can check the site before opening it again:

```php
use Tirian\Maintenance;

if (($_SERVER['REMOTE_ADDR'] ?? "") == "203.0.113.5") {
    Maintenance::Bypass();
}
```

The check happens in `$app->Run()`, so a bypass has to be set before that. The Deploy plugin uses this to keep its webhook working during maintenance, and the [admin](../../Backend/Plugins/Admin.md) stays open too.

## How it works

Maintenance mode is a file, `storage/maintenance`. That means it works even when the database is down, and any process on the server can turn it on or off. The Harmony commands are the tidy way to do it, and `Maintenance::Enable($retry)`, `Maintenance::Disable()` and `Maintenance::IsOn()` do the same from PHP.
