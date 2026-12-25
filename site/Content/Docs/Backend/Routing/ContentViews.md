---
title: Content views
order: 4
---

A content view turns a folder of files into pages. Each file is a page, and one wrapper view renders all of them. It's how you do docs, blog posts, changelogs, or anything else that's mostly text you'd rather write in markdown than in PHP.

These docs are one: every page is a markdown file in `site/Content/Docs`.

## Setting one up

Mount a folder in `boot.php`:

```php
$app->ContentView("Docs", "*Document", "/");
```

| Argument | What it is |
| --- | --- |
| folder | Relative to `site/Content`. Everything in it is a page, subfolders included. |
| view | The wrapper view that renders each page. Name it with a `*` so it isn't a route of its own. |
| prefix | Where the pages go. `"/blog"` puts `site/Content/Posts/Hello.md` at `/blog/hello`. |

You can mount more than one folder. Files are routed like [views](Index.md): the extension is dropped, PascalCase becomes snake_case, folders become slashes and `Index` is its folder.

| File in `site/Content/Docs` | Route |
| --- | --- |
| `Index.md` | `/` |
| `GettingStarted.md` | `/getting_started` |
| `Routing/Index.md` | `/routing` |
| `Routing/Views.md` | `/routing/views` |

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
// site/Routes/Views/*Document.php
<$route
cache 60
$>
<?php
use Tirian\Frontend\Content;
use Tirian\Frontend\Embed;
use Tirian\Frontend\Markdown;
use Tirian\Frontend\View;

View::Layout("Docs");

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

`View::$name` is the wrapper's name without the `*` (`Document`), so every page shares the page script `frontend/src/JS/Views/Document.js`.

## Markdown

`Markdown::Parse($text)` renders GitHub flavoured markdown: tables, task lists, strikethrough and autolinks, plus footnotes and definition lists. Every heading gets an id and a `#` link after it, so you can link to `/routing/views#layouts`. HTML in the markdown is kept, except tags GitHub also blocks like `<script>`, `<iframe>` and `<style>`, which are escaped. Unsafe links (`javascript:` and the like) are dropped.

Pass `false` as the second argument to leave out the ids and `#` links: `Markdown::Parse($text, false)`. A single new line is normally just a space, pass `true` as the third argument to turn each one into a `<br>`: `Markdown::Parse($text, false, true)`.

For text your users wrote there's [UserText](../Plugins/UserText.md), with safe HTML and mentions. To take out all HTML instead, pass `true` as the fourth argument: `Markdown::Parse($text, false, true, true)`.

### Alerts

A quote that starts with a type on its own line becomes a coloured box, the same as [on GitHub](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts):

```markdown
> [!WARNING]
> Never use it as a file path without checking it first.
```

> [!NOTE]
> Something good to know.

> [!TIP]
> A better or easier way to do something.

> [!IMPORTANT]
> Needed for it to work.

> [!WARNING]
> Something that breaks if you miss it.

> [!CAUTION]
> Something that deletes things or can't be undone.

The look is in `tirian/css/index.css`. For your own, the box has the classes `markdown-alert` and `markdown-alert-warning`, its title has `markdown-alert-title`, and `--alert-col` is the colour.

[`Markdown()` in JS](../../Frontend/Markdown.md) doesn't have these.

### Links between pages

Link to another page by its file, relative to the one you're in: `[Sessions](../Plugins/Session.md#csrf)`. `Markdown::Parse()` turns it into that page's url, so links keep working when the folder is mounted somewhere else.

## Navigation

`Content::Pages($prefix = "/")` lists every page under a prefix, sorted by `order` then path. Each entry has `path`, `file`, `title`, `order` and `meta`, plus `prefix` (where its folder is mounted), `folder` (the file's folder inside the content folder, empty at the top) and `index` (whether it's an `Index` file). The docs build their tabs, sidebar and previous and next links from it, so a new file shows up on its own.

```php
foreach (Content::Pages("/blog") as $page) {
    echo '<a href="' . e($page["path"]) . '">' . e($page["title"]) . '</a>';
}
```

`Sitemap::AddContent()` puts the same pages in the [sitemap](Sitemap.md).
