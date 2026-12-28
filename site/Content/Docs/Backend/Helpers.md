---
title: Helpers
order: 30
description: Small PHP functions for things most sites need.
---

## Discord webhooks

```php
use Tirian\Utils\Discord;

Discord::Send(AppConfig::Get("MOD_WEBHOOK"), "New report", "Someone reported a comment", 0xe5484d);
```

That's a title, a text and a colour. For more than one embed, or another name or picture, `SendMessage` takes what [Discord's docs](https://discord.com/developers/docs/resources/webhook#execute-webhook) have for a webhook message:

```php
Discord::SendMessage(AppConfig::Get("MOD_WEBHOOK"), [
    "username" => "Reports",
    "embeds" => [["title" => "New report"]],
]);
```

Both return `true` when Discord took it, and never ping anyone. The page waits for Discord, up to 10 seconds. Check the key with [`Skip()`](../Guide/Configuration.md#missing-keys-in-dev) first, so it drops out in dev.

[Services](Services/Tools.md#discord) have their own `Discord`, which keeps to Discord's limits. Use that one for lots of messages.

## After the response

Some work doesn't need to keep the visitor waiting. `App::AfterResponse()` runs it once they have the whole response:

```php
use Tirian\App;

App::AfterResponse(function () use ($id) {
    Connection::execOperation("UPDATE Posts SET Views = Views + 1 WHERE ID = ?", "i", [$id]);
});
```

It also runs when the request crashed. On the command line it never does, so don't use it in tasks or Harmony commands.

- The PHP worker stays busy until it's done, so keep it short. Longer work belongs in a [task](../Guide/Harmony/Tasks.md) or a [service](Services/Index.md).
- In dev, with PHP's built in server, it runs before the connection closes.
- Errors in it are reported like any other, and the visitor never sees them. One failing doesn't stop the next.
- Anything it prints is thrown away.
- Headers are already sent, so it's too late for cookies or for starting a session.
- A transaction the request left open is rolled back first.

## The rest

| Function | What it does |
| --- | --- |
| `e($value)` | Escapes text for html. It's there everywhere, without a `use`. |
| `Tirian\Utils\Utils::ClientIP()` | The visitor's IP. Behind Cloudflare it's the real one, and visitors can't fake it with a header. |
| `Tirian\Utils\Time::Ago($date)` | "3 hours ago", in English. In JS there's [D2](../Frontend/D2.md#time). |
| `Tirian\Utils\Time::Element($date, $mode)` | A `<time>` that JS fills in like [`D2.TimeText`](../Frontend/D2.md#time). `$mode` is `relative` (the default) or `absolute`. |
| `Tirian\Utils\Utils::GetStoragePath()` | The full path of `storage/`. |
| `Tirian\Utils\Utils::GetRootPath()` | The full path of the site. |
