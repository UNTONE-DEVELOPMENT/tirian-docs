---
title: Views and layouts
order: 1
---

A view is a PHP file in `site/Routes/Views/`. Whatever it outputs is the page.

```php
// site/Routes/Views/About.php
<?php
use Tirian\Frontend\Embed;
use Tirian\Frontend\View;

View::Layout("Base");
Embed::SetTitle("About");
?>

<h1>About</h1>
<p>Some text.</p>
```

A view can also start with a `<$route ... $>` header for things like login checks and rate limits that have to happen before it runs. See [Route blocks](RouteBlocks.md).

Views run in their own scope, so variables don't leak between a view and its layout. Use `e()` to escape anything you echo, it's a short `htmlspecialchars`.

## Layouts

`View::Layout("Base")` wraps the page in `site/Routes/Layouts/Base.php` once the view finishes. The layout gets the page's output in `View::$currentContent`:

```php
// site/Routes/Layouts/Base.php
<?php
use Tirian\Frontend\View;
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <?php View::EmbedTags(); ?>
    <?php View::Asset(); ?>
</head>
<body>
<?= View::$currentContent ?>
</body>
</html>
```

A layout can call `View::Layout()` itself, which nests it inside another layout. The docs site does this: pages use `Docs`, which adds the sidebar and then uses `Base`. Layouts in folders are named by their path, so `site/Routes/Layouts/Admin/Panel.php` is `Admin/Panel`.

A view that never calls `View::Layout()` is sent as is, which is handy for small endpoints and fragments.

## Partials

A partial is a piece of a page used in more than one place. It's a file in `site/Routes/Partials/` that returns a function:

```php
// site/Routes/Partials/Blog/Card.php
<?php

return function ($post, $large = false) {
    $class = "card";
    if ($large) {
        $class .= " large";
    }
    ?>
    <a class="<?= $class ?>" href="/blog/<?= e($post["Key"]) ?>">
        <h2><?= e($post["Title"]) ?></h2>
    </a>
    <?php
};
```

Views, layouts and other partials draw it by its path, with named arguments:

```php
<?php View::Partial("Blog/Card", post: $post, large: true); ?>
```

It prints where it's called. Partials only see what they're given, and a missing or misspelled argument throws an error.

`View::Partial()` returns whatever the function returns. When two pages share a partial that is the whole page, return it from the view so a `return 404;` inside still works:

```php
// site/Routes/Views/Posts/New.php
return View::Partial("PostEditor", id: null);
```

When two routes are exactly the same page, skip the partial and include the other view:

```php
// site/Routes/Views/Medals/Index.php
return include __DIR__ . "/{medal}.php";
```

The included view can't have a `<$route ... $>` header, it would end up on the page. `View::$name` stays the first view's, so give them the same script with `View::Script()`.

Partials can call `View::Layout()` and `Embed` like a view can. They can't have a `<$route ... $>` header, that stays in the view.

## Embeds and head tags

`View::EmbedTags()` prints the description, keywords and link preview tags set with `Embed`, plus the CSRF meta tag when the Session plugin is on (the frontend request helper sends it for you) and what [`HasPermission`](../Permissions.md#in-js) needs.

```php
Embed::SetTitle("Notes");
Embed::SetDescription("Your notes");
Embed::SetBannerImage("/banner.png");
```

`Embed::Title()` is for the `<title>` tag. `Embed::SetTitleFormat("{title} - My site")` in `boot.php` puts the site's name behind every title, and pages without one get just the site's name.

| Name | What it does |
| --- | --- |
| `Embed::SetTitle($title)` | The page's title. |
| `Embed::SetDescription($text)` | The description, HTML tags are taken out. |
| `Embed::AddTags("notes,writing")` | Adds keywords. Call it in the layout for ones every page has. The title is added by itself. |
| `Embed::SetImage($url, $width = null, $height = null)` | A small image next to the text. |
| `Embed::SetBannerImage($url, $width = null, $height = null)` | A wide image, it wins over the small one. |
| `Embed::SetImageAlt($text)` | Describes the image. |
| `Embed::$largeImage = true` | Shows a `SetImage` one large too. |
| `Embed::SetArticle($published, $author, $section, $tags)` | For posts. The date looks like `2026-12-24T12:00:00Z`, the tags are separated by commas. |
| `Embed::$ld = [...]` | [Structured data](https://schema.org) for search engines, printed as JSON. |
| `Embed::$locale` | `en_GB` by default. |
| `Embed::SetUrl($url)`, `SetType($type)`, `SetSiteName($name)` | The rest of the preview. |

Relative image urls are made absolute using `URL` from `.env`. The layout only has to print the `<title>`, don't add a description or keywords tag to it.

## Page scripts

`View::Asset()` prints the bundle tags for the current view. Each view can have its own script in `frontend/src/JS/Views/`, named after the view:

| View | Script |
| --- | --- |
| `site/Routes/Views/Index.php` | `frontend/src/JS/Views/Index.js` |
| `site/Routes/Views/Blog/Archive.php` | `frontend/src/JS/Views/Blog.Archive.js` |
| `site/Routes/Views/Item.{id}.php` | `frontend/src/JS/Views/Item.id.js` |
| `site/Routes/Views/Wiki/{path*}.php` | `frontend/src/JS/Views/Wiki.path.js` |

When several views share a script, call `View::Script("Blog")` in the view or its layout, before `View::Asset()`.

`View::$name` holds the current view's name, from where its file sits (`Index`, `Blog.Archive`, `Item.{id}`). Pass a name to `View::Asset("other")` to load a different view's bundle. More on the scripts themselves in [Frontend](../../Frontend/Index.md#page-scripts).

## Data for the page's JS

`View::PageData()` hands data to the page's script:

```php
View::PageData("folder", ["ID" => $folder["ID"], "Name" => $folder["Name"]]);
```

```js
import { PageData } from "tirian";

const folder = PageData("folder");
```

It prints a `<script type="application/json">` where it's called, with anything that could break out of it escaped. Everything in it is readable in the page's source, so only send what the visitor may see.

Call it in a layout for things every page needs, like the logged in user. A layout and a view can't use the same key, that throws an error. An empty PHP array is `[]` in JS, use `(object)[]` for `{}`.

## Ending a request early

```php
View::Redirect("/login");        // 302
View::Redirect("/new-home", 301);
return 404;                      // renders *404.php
```

`View::Redirect()` throws a `Tirian\ViewStop`, so nothing after it runs. You can throw one yourself for anything else:

```php
use Tirian\ViewStop;

throw new ViewStop(410);
throw ViewStop::Message(403, "no_permission");
```

`ViewStop::Message()` sends JSON on api routes and plain text everywhere else.

## Islands

With a site made using `--react` or `--svelte`, a view can mount a component:

```php
View::ReactIsland("NoteEditor", ["id" => $id]);
View::SvelteIsland("forms/Login", ["next" => "/notes"]);
```

The props are passed to the component as JSON. See [Islands](../../Frontend/Islands.md).

## Reference

| Name | What it does |
| --- | --- |
| `View::Layout($name)` | Wraps the page in `site/Routes/Layouts/$name.php`. |
| `View::Partial($name, ...$args)` | Draws `site/Routes/Partials/$name.php` and returns what it returns. |
| `View::$currentContent` | The inner content, inside a layout. |
| `View::$name` | Name of the running view. |
| `View::PageData($key, $data)` | Data for the page's JS. |
| `View::Script($name)` | The script to use instead of the view's own. |
| `View::Asset($name = null)` | Bundle tags for a view, the current one by default. |
| `View::EmbedTags()` | Embed and CSRF meta tags, and the visitor's permissions for JS. |
| `View::Redirect($url, $code = 302)` | Redirects and stops the view. |
| `View::Status($code)` | Renders the status page for a code. |
| `View::Island($type, $name, $props = [], $className = "")` | Outputs an island for `$type` (`react`, `svelte`). |
| `View::ReactIsland($name, $props = [], $className = "")` | Outputs a React island. |
| `View::SvelteIsland($name, $props = [], $className = "")` | Outputs a Svelte island. |
