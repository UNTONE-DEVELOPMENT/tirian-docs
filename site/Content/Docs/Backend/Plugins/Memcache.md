---
title: Memcache
order: 4
---

The Memcache plugin gives the rest of Tirian somewhere fast to keep things between requests. With it on:

- `execSelect` and `execSimpleSelect` can cache their results. See [caching](../Database/Index.md#caching).
- `rateLimit` counts in memcache instead of in files, so limits hold across several servers and are faster.

```php
$app->Enable(Memcache::class);
```

It needs the `memcached` or `memcache` PHP extension, either works.

## Config

| Key | Type | Default |
| --- | --- | --- |
| `MEMCACHE_HOST` | string | `127.0.0.1` |
| `MEMCACHE_PORT` | int | `11211` |
| `MEMCACHE_PREFIX` | string | the `name` in `tirian.json` |

The prefix keeps sites on the same memcache apart. Set it when you run the same site more than once on a server, like production and staging, so each copy has its own cache. Servers that should share a cache and rate limits need the same one.

## When memcache is down

The site keeps working. If the server can't be reached, it's logged once, every cached query goes to the database, and rate limits let requests through until it's back. Losing the cache should make the site slower, not broken.

## Using it directly

```php
use Tirian\Plugins\Memcache\Memcache;

Memcache::Set("homepage_stats", json_encode($stats), 300);

$cached = Memcache::Get("homepage_stats");
if ($cached !== false) {
    $stats = json_decode($cached, true);
}

Memcache::Delete("homepage_stats");
```

`Get` returns `false` on a miss. Keys can be any string, they're hashed before they reach memcache, so spaces and long keys are fine.

Most of the time you want `Layer`, which gives you what's cached or runs the function and keeps what it returns:

```php
$user = Memcache::Layer("user_" . $id, function () use ($id) {
    return Api::User($id);
}, 3600);
```

It isn't kept when the function returns `null`, so something that failed is tried again next time. With the plugin off the function always runs, so you don't have to check for that.

## Without it

Rate limits are kept in APCu when the extension is on, otherwise in `storage/ratelimit/`, one small file per limit. Query caching does nothing. That's fine for a single server.
