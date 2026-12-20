---
title: Memcache
order: 4
---

The Memcache plugin gives the rest of Tirian somewhere fast to keep things between requests. With it on:

- `execSelect` and `execSimpleSelect` can cache their results. See [caching](../database/index.md#caching).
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

## Without it

Rate limits are kept in APCu when the extension is on, otherwise in `storage/ratelimit/`, one small file per limit. Query caching does nothing. That's fine for a single server.
