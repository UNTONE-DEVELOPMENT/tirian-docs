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

[Services](Services/Index.md#what-a-service-gets) have their own `Discord`, which keeps to Discord's limits. Use that one for lots of messages.

## The rest

| Function | What it does |
| --- | --- |
| `e($value)` | Escapes text for html. It's there everywhere, without a `use`. |
| `Tirian\Utils\Utils::ClientIP()` | The visitor's IP. Behind Cloudflare it's the real one, and visitors can't fake it with a header. |
| `Tirian\Utils\Time::Ago($date)` | "3 hours ago", in English. In JS there's [D2](../Frontend/D2.md#time). |
| `Tirian\Utils\Time::Element($date, $mode)` | A `<time>` that JS fills in like [`D2.TimeText`](../Frontend/D2.md#time). `$mode` is `relative` (the default) or `absolute`. |
| `Tirian\Utils\Utils::GetStoragePath()` | The full path of `storage/`. |
| `Tirian\Utils\Utils::GetRootPath()` | The full path of the site. |
