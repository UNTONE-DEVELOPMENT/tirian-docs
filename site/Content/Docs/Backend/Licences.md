---
title: Licences
order: 40
description: Listing the open source packages a site is built with.
---

`Tirian\Frontend\Licences` reads the licences of everything a site has installed, so a licences page stays right by itself.

```php
// site/Routes/Views/Licences.php
<?php
use Tirian\Frontend\Licences;
use Tirian\Frontend\View;

View::Layout("Base");
?>

<div class="licences">
    <?php
    Licences::Render(Licences::Frontend());
    Licences::Render(Licences::Backend());
    ?>
</div>
```

| Name | What it does |
| --- | --- |
| `Licences::Frontend()` | The `dependencies` in `frontend/package.json`, and theirs. |
| `Licences::Backend()` | Every composer package that isn't a dev one. |
| `Licences::Render($packages)` | Prints a list. A package is only printed once on a page. |

Each package is `["name", "licenseName", "licenseText", "url", "dependencies"]`. `licenseText` is `null` when the package doesn't come with a licence file.

Code you've copied into the site isn't installed, so it isn't found. Give `Render` your own list for it:

```php
Licences::Render([[
    "name" => "some-script",
    "licenseName" => "MIT",
    "licenseText" => "Copyright (c) someone",
    "url" => "https://example.com",
    "dependencies" => [],
]]);
```

`harmony build` saves the frontend list to `public/dist/licences.json`, so a server that gets its frontend from a build elsewhere doesn't need `node_modules`.

Nothing is styled. Each package is a `.licence` with an `h3`, a `p`, and a `div` around its dependencies.
