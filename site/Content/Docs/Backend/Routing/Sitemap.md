---
title: Sitemap
order: 5
description: sitemap.xml and robots.txt.
---

A sitemap is a normal [view](Views.md) that adds its urls with `Sitemap`. The `[.]` in the file name is a real dot, so this one is at `/sitemap.xml`:

```php
// site/Routes/Views/Sitemap[.]xml.php
<?php
use App\Medals;
use Tirian\Frontend\Sitemap;

Sitemap::Cached(86400, function () {
    Sitemap::Add("/");
    Sitemap::Add("/medals");
    foreach (Medals::GetAll() as $medal) {
        Sitemap::Add("/medals/" . rawurlencode($medal["Name"]), $medal["Date"]);
    }
    Sitemap::AddContent("/blog");
});
```

| Name | What it does |
| --- | --- |
| `Sitemap::Cached($seconds, $callback, $domain = null)` | Prints the sitemap. The callback only runs when the saved one is older than `$seconds`. |
| `Sitemap::Add($path, $lastmod = null)` | Adds a url. `URL` from `.env` goes in front of a path, a full url is left alone. `$lastmod` is when the page last changed, a date or a timestamp. |
| `Sitemap::AddContent($prefix = "/")` | Adds every [content view](ContentViews.md) page under a prefix. |

Urls are escaped for xml, but names with spaces or symbols still need `rawurlencode()` like in any other link. `AddContent()` does that itself.

There's no priority or changefreq, Google ignores both. One sitemap can have 50,000 urls, adding more than that throws an error.

## Caching

The xml is saved in `storage/sitemaps/`, one file per domain. Delete the file to have it made again right away.

The file is named after the domain in `URL`. A site with more than one domain passes the one it's making the sitemap for, and adds full urls:

```php
Sitemap::Cached(86400, function () use ($label) {
    Sitemap::Add("https://" . $label["Domain"] . "/");
}, $label["Domain"]);
```

Take the domain from your own list, not from `$_SERVER["HTTP_HOST"]`. Visitors can put anything in that, and each one would get its own file.

## robots.txt

Search engines find the sitemap through `public/robots.txt`. It needs the full url:

```
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
```
