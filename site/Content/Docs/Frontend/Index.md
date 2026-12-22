---
title: Frontend
order: 2
description: Vite, page scripts and the tirian package.
---

Every site has a `frontend/` folder with its own `package.json`. It depends on `tirian` (`"tirian": "workspace:*"`), the JS half of the framework in `vendor/tirian/framework/frontend`, so the PHP and JS sides are always the same version. The frontend is one workspace in the site's Bun workspace, installed with `./harmony install` along with any [services](../Backend/Services/Index.md). Vite runs on Bun.

```
frontend/
  package.json
  src/
    index.js           loaded on every page
    Css/
      Vars.css         your theme variables
      Views/           css for one view, imported from its script
    JS/
      Views/           one script per view, loaded only on that view
```

## Building

You don't run Vite yourself:

| Command | What it does |
| --- | --- |
| `./harmony dev` | A Vite watch build next to the PHP server. Saves to PHP or JS reload the page. |
| `./harmony build` | A production build into `public/dist`. |

Dev and production use the same build, served from `public/dist` either way, so there's no dev server with different behaviour to keep in mind.

A site doesn't need a `vite.config.js`. Without one the config from the `tirian` package is used. To change something, make your own and pass your changes to `tirian()`:

```js
// frontend/vite.config.js
import { tirian } from "tirian/vite";

export default tirian({
    build: {
        sourcemap: true,
    },
});
```

Your options are merged over the defaults. For changes that need the whole config, pass a function as the second argument, it gets the merged config and returns the new one.

## Page scripts

`src/index.js` is in every page. On top of that, each [view](../Backend/Routing/Views.md) can have its own script in `src/JS/Views/`, named after the view, and `View::Asset()` loads it only on that page:

| View | Script |
| --- | --- |
| `site/Routes/Views/Index.php` | `src/JS/Views/Index.js` |
| `site/Routes/Views/Notes.php` | `src/JS/Views/Notes.js` |
| `site/Routes/Views/Blog/Archive.php` | `src/JS/Views/Blog.Archive.js` |
| `site/Routes/Views/Item.{id}.php` | `src/JS/Views/Item.id.js` |

```js
// frontend/src/JS/Views/Notes.js
import { DoRequest } from "tirian";

const form = document.getElementById("add-note");
form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const response = await DoRequest("POST", "/api/notes/create", { body: form.body.value });
    if (response.success === true) {
        location.reload();
    }
});
```

CSS imported from a page script is loaded with it, and shared code between scripts is split into chunks that are preloaded. A new page script is picked up by `harmony dev` on its own.

## StartTirian

```js
// frontend/src/index.js
import "tirian/css/index.css";
import "tirian/icons/lucide.css";
import "./Css/Vars.css";
import { StartTirian } from "tirian";

StartTirian();

// your own things go here
```

That's what a new site starts with. `StartTirian()` sets up everything Tirian has: [islands](Islands.md), [the site's own icons](Icons.md#your-own-icons), the [debug panel](../Guide/DebugPanel.md), [tooltips, brand icons and the rest of the UI](UI/Index.md). It also picks up elements that are added to the page later.

The bigger parts, like tooltips, are only downloaded once a page uses them. React and Svelte are only in the build when they're turned on in `tirian.json`.

The options are for islands, see [wrapping every island](Islands.md#wrapping-every-island):

```js
StartTirian({
    react: { wrap },
    svelte: { context },
});
```

## CSS

`StartTirian` brings the variables and the CSS for Tirian's own UI, like toasts and overlays, so there's nothing to import for those.

`tirian/css/index.css` is optional. It has the base styles for plain elements, like links, buttons and inputs. Leave it out if the site styles those itself.

It's all in a `tirian` cascade layer, so any of your own CSS wins over it without fighting specificity.

Change the look through the variables in `Css/Vars.css`:

```css
:root {
    --t-bg: #0e0e0f;
    --t-bg-2: #19191b;
    --t-fg: #ececec;
    --t-fg-dim: #8f8f94;
    --t-accent: #d4d4d8;
    --t-border: #2c2c30;
    --t-radius: 10px;
    --t-radius-small: 6px;
    --t-font: system-ui, sans-serif;
}
```

## The package

| Import | What's in it |
| --- | --- |
| `tirian` | `StartTirian`, `D2`, `Icons`, `TirianIcons` and the request functions. |
| `tirian/requests` | [Requests](Requests.md) on their own. |
| `tirian/ui` | [Toasts, overlays, modals, loaders, orderable lists, dropdowns and the lightbox](UI/Index.md). |
| `tirian/elements/*` | Custom elements, imported one by one. The [image drag area](UI/ImageDragArea.md) is there. |
| `tirian/utils` | Small helpers, url params, HTML sanitizing and lazy loading, see [below](#utilities). |
| `tirian/react` | React [islands](Islands.md). |
| `tirian/svelte` | Svelte [islands](Islands.md). |
| `tirian/islands` | The shared island element, for [another framework](Islands.md#another-framework). |
| `tirian/vite` | The Vite config. |
| `tirian/css/*` | The stylesheets. |
| `tirian/icons/*` | The [icon packs](Icons.md). |

[D2](D2.md) is the DOM helper for building elements in JS.

## Utilities

From `tirian/utils`:

| Function | What it does |
| --- | --- |
| `debounce(fn, ms)` | Calls `fn` once calls stop for `ms`. |
| `removeItemOnce(array, item)`, `removeItemAll(array, item)` | Removes an item from an array in place. |
| `IsJsonString(text)` | Whether a string parses as JSON. |
| `timeAgo(date)`, `timeAgoApprox(date)`, `timeAgoLarge(date)` | "3 hours ago", "around 3 hours ago", "4 years 2 months ago". |
| `openDB`, `getFromDB`, `putInDB`, `deleteFromDB`, `cleanExpiredCache` | A small IndexedDB store, used by the request cache. |
| `getParam(key, fallback)`, `insertParam(key, value, push)`, `removeParam(key, push)` | Read and change query parameters without reloading. |
| `getSections(pattern)`, `setSections(pattern, values, push)`, `removeSection(pattern, key, push)` | The same for `{parts}` of the path: `getSections("/portfolio/{key}")` on `/portfolio/abc` is `{ key: "abc" }`, `null` when the path doesn't match. |
| `setHistory(push, replace)` | Swaps how the two above write history, for sites with their own client side router. |
| `setSamePage(check)` | For the same sites. `check(event)` gets the `popstate` event and returns whether it's still the same page, so [tabs](UI/Tabs.md) leave the rest to the router. |
| `GetSetting(key, fallback)`, `SetSetting(key, value)`, `OnSetting(key, callback)` | Settings saved in the visitor's browser, see below. |
| `SanitizeHTML(html, extra)` | Cleans user or markdown HTML with DOMPurify, see below. |
| `createLazyLoadInstance()` | A [vanilla-lazyload](https://github.com/verlok/vanilla-lazyload) instance for every `img.lazy` with a `data-src`, which is what `D2.LazyImage` makes. Call `update()` on it after adding more. |

### Settings

```js
import { GetSetting, SetSetting, OnSetting } from "tirian/utils";

const filter = GetSetting("medals.obtainedFilter", "all");
SetSetting("medals.obtainedFilter", "unobtained");
OnSetting("medals.obtainedFilter", (value) => { ... });
```

For things like filters, collapsed groups and dismissed prompts. They're saved in `localStorage` under the key you give, not on the account, so they don't follow someone to another device.

Values are stored as JSON, so booleans, numbers, arrays and objects come back as what they were. Anything already there that isn't JSON comes back as a string.

`OnSetting` runs when the setting changes, in this tab or another one. It doesn't run with the current value, use `GetSetting` for that.

If the browser blocks storage nothing breaks, settings just aren't remembered.

### SanitizeHTML

```js
import { marked } from "marked";
import { SanitizeHTML } from "tirian/utils";

element.innerHTML = SanitizeHTML(marked.parse(markdown));
```

Keeps text formatting, lists, tables, links and images, and drops everything else, scripts and event attributes included. Urls have to be `http` or `https`.

| Extra option | What it does |
| --- | --- |
| `tags` | More tags to allow, like a custom element. |
| `attributes` | More attributes to allow. |
| `embeds` | `true` allows `<iframe>`, only from YouTube and Vimeo. |

```js
SanitizeHTML(html, { tags: ["comments-section"], attributes: ["section", "ref"], embeds: true });
```

`comments-section`'s `section` and `ref` attributes are limited to letters, numbers, `_` and `-`, since they end up in api urls.
