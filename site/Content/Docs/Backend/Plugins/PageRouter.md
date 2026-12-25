---
title: Page router
order: 11
---

The PageRouter plugin makes links swap the page without reloading it. Everything in the layout around the page stays as it is: a navbar, a player, an open websocket. Pages stay normal PHP views, and every url still works as a normal load.

Links are normal links. The router asks for the new page in the background, loads its images, script and CSS behind the old one, and fades it in once it's ready.

## Setting up

Enable it in `boot.php`:

```php
$app->Enable(PageRouter::class);
```

In the layout, draw the page with `PageRouter::Content()` instead of `View::$currentContent`:

```php
// site/Routes/Layouts/Base.php
use Tirian\Plugins\PageRouter\PageRouter;

<body>
    <nav page-links>...</nav>
    <?php PageRouter::Content("page"); ?>
</body>
```

It makes a `<div class="page">` with the page in it, and that's the part that gets swapped. With layouts inside layouts, put it in the one that everything inside should change with. If that layout has a parent, call `View::Layout()` before `PageRouter::Content()`.

Then rebuild the frontend, or restart `./harmony dev`. `tirian.Start()` starts the router.

## Which pages get swapped

A page is swapped when it has the same layout as the one on screen, and its [script](../../Frontend/Index.md#page-scripts) can be started and stopped. Anything else loads normally, so you can turn the plugin on first and move pages over one by one.

| Page script | What happens |
| --- | --- |
| Exports a [`View`](../../Frontend/Index.md#views) | Swapped. |
| Only imports CSS | Swapped. |
| No script | Swapped. |
| Runs on its own | Going to it and away from it loads normally. |

These load normally too:

- pages with another layout, or no layout
- pages with a `<script>` that runs in them, those don't work in HTML that's added later
- everything after a deploy, so nobody keeps running old JS
- everything after logging in or out, switching language, or when someone's permissions changed, since the layout has to change

`PageRouter::FullReload()` in a view makes that page load normally. For one link, put `page-reload` on it.

If a layout looks different on some pages, give `Content()` a key as its second argument. Going to a page with another key loads normally:

```php
PageRouter::Content("page", $slim ? "slim" : "");
```

## Titles

The router sets the title from `Embed::Title()`, so the layout should use that too. Set the format in `boot.php`:

```php
Embed::SetTitleFormat("{title} - Tirian");
```

```php
<title><?= e(Embed::Title()) ?></title>
```

## CSS

Two pages are there at once for a moment, so the build scopes everything in `Css/Views/` to pages that import it. A few things work differently in those files:

| In `Css/Views` | What to do |
| --- | --- |
| The page's own element | It's `:scope`. |
| `body`, `:root` or something in the layout | Put it in `@global { ... }`. It only counts while that page is open. `html` is `:scope` in there. |
| Overlays, open dropdowns and anything else on the body | Move it to `Site.css`, or use `@global`. |

```css
/* Css/Views/Wiki.css */
:scope {
    padding: 20px;
}

@global {
    body {
        overflow: visible;
    }
}
```

`@keyframes` and `@font-face` aren't scoped. CSS outside `Css/Views/` isn't either, and stays loaded once a page brought it in.

## Things around the page

| Attribute | What it does |
| --- | --- |
| `page-links` | On anything with links in it. The link to the current page gets the class `active`, or the one you give it: `page-links="current"`. |
| `page-persist="name"` | On something inside the page. When the next page has one with the same name, it's moved over as it is, with its scroll and typed text. Good for sidebars. |
| `page-scroll` | On something inside the page that scrolls by itself, so going back restores it. The page's own scroll doesn't need it. |
| `page-reload` | On a link, to load it normally. |

Islands in a persisted element keep running in browsers with `moveBefore`, and start again in the others.

## From JS

```js
import { PageRouter } from "tirian/page-router";

PageRouter.Navigate("/notes/5");
PageRouter.Reload();
```

| Method | What it does |
| --- | --- |
| `Navigate(url)` | Goes to a page. |
| `Reload()` | Loads the current page again and stays where it is. Use it instead of `location.reload()`. |
| `SoftPush(url, state)`, `SoftReplace(url, state)` | Change the url without leaving the page. The [url helpers](../../Frontend/Index.md#utilities) and [tabs](../../Frontend/UI/Tabs.md) already use these. |
| `IsSamePage(event)` | For your own `popstate` listeners. `false` means the router is going to another page. |

All of them work on pages that load normally too.

A `beforeunload` listener that asks about unsaved changes also works for swapped pages, they get a modal. Its texts are in `PageRouter.strings`.

### Events

These are sent on `window`:

| Event | When |
| --- | --- |
| `tirian:page-leave` | A link was clicked. Dropdowns and overlays close themselves here. |
| `tirian:page-ready` | The new page is there but still hidden, in `event.detail.page`. |
| `tirian:page-change` | The new page is on screen, in `event.detail.page`. |

`src/index.js` only runs once now, so anything in it that looks for something inside the page has to run again on `tirian:page-change`, or move to the page's view.

## Look

The loading bar uses `--t-accent` and has the class `page-bar`. A page that takes longer than 3 seconds gets `page-slow` on the old one, which dims it. The fade is a [view transition](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API), so `::view-transition-old(root)` and `::view-transition-new(root)` change it.

## Caching

The same url answers with a page or with JSON, so every page sends `Vary: X-Tirian-Page`. A page's JSON is never `public`, even with the [`cache`](../Routing/RouteBlocks.md#built-in-keys) key.
