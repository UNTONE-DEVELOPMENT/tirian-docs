---
title: Content views
order: 4
---

A content view turns a folder of files into pages. Each file is a page, and one wrapper view renders all of them. It's how you do docs, blog posts, changelogs, or anything else that's mostly text you'd rather write in markdown than in PHP.

These docs are one: every page is a markdown file in `app/docs`.

## Setting one up

Mount a folder in `app/boot.php`:

```php
$app->ContentView("app/docs", "*document", "/");
```

| Argument | What it is |
| --- | --- |
| folder | Relative to the site root. Everything in it is a page, subfolders included. |
| view | The wrapper view that renders each page. Name it with a `*` so it isn't a route of its own. |
| prefix | Where the pages go. `"/blog"` puts `app/posts/hello.md` at `/blog/hello`. |

You can mount more than one folder. Files are routed like [views](index.md): the extension is dropped, folders become slashes and `index` is its folder.

| File in `app/docs` | Route |
| --- | --- |
| `index.md` | `/` |
| `getting-started.md` | `/getting-started` |
| `routing/index.md` | `/routing` |
| `routing/views.md` | `/routing/views` |

Files starting with a dot are skipped. If a content file and a view want the same route, you get an error instead of one silently winning.

## Front matter

A file can start with a YAML block between `---` lines. It's parsed into `Content::$meta` and is otherwise up to you, Tirian doesn't need any of it.

```markdown
---
title: Route blocks
order: 2
description: The header at the top of a file.
---

The page text starts here.
```

Two keys are used by `Content::Pages()` when listing pages: `title` (the file name is used if there isn't one) and `order` (0 if there isn't one).

## The wrapper view

The wrapper is a normal view. While it runs, the page being rendered is in these:

| Name | What it holds |
| --- | --- |
| `Content::$text` | The file's text, without the front matter. |
| `Content::$meta` | The front matter as an array. |
| `Content::$path` | The page's route, like `/routing/views`. |
| `Content::$file` | Full path of the file. |

```php
// app/views/*document.php
<$route
cache 60
$>
<?php
use Tirian\Frontend\Content;
use Tirian\Frontend\Embed;
use Tirian\Frontend\Markdown;
use Tirian\Frontend\View;

View::Layout("docs");

$title = basename(Content::$path);
if (isset(Content::$meta["title"])) {
    $title = Content::$meta["title"];
}
Embed::SetTitle($title);
?>

<article class="markdown">
    <h1><?= e($title) ?></h1>
    <?= Markdown::Parse(Content::$text) ?>
</article>
```

The wrapper's route block applies to every page it renders, so `cache 60` here caches the whole folder.

Nothing makes the files markdown. The wrapper decides what the text is, so the same thing works for plain text, HTML fragments or anything else you can render.

`View::$name` is the wrapper's name without the `*` (`document`), so every page shares the page script `frontend/src/js/views/document.js`.

## Markdown

`Markdown::Parse($text)` renders GitHub flavoured markdown: tables, task lists, strikethrough and autolinks. Every heading gets an id and a `#` link after it, so you can link to `/routing/views#layouts`. HTML in the markdown is kept, except tags GitHub also blocks like `<script>`, `<iframe>` and `<style>`, which are escaped. Unsafe links (`javascript:` and the like) are dropped.

## Navigation

`Content::Pages($prefix = "/")` lists every page under a prefix, sorted by `order` then path. Each entry has `path`, `file`, `title`, `order` and `meta`. The docs build their sidebar and previous and next links from it, so a new file shows up in the sidebar on its own.

```php
foreach (Content::Pages("/blog") as $page) {
    echo '<a href="' . e($page["path"]) . '">' . e($page["title"]) . '</a>';
}
```
