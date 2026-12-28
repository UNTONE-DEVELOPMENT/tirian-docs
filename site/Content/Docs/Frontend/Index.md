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
    sw.js              optional, a service worker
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
| `./harmony dev` | A Vite watch build next to the PHP server. Saves to PHP or JS reload the page, CSS is swapped without reloading. |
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

Data from PHP comes in through [`PageData`](../Backend/Routing/Views.md#data-for-the-pages-js):

```js
import { PageData } from "tirian";

const folder = PageData("folder");
const filters = PageData("filters", {}); // when the page doesn't have it
```

It's parsed once, so changes you make to it are still there the next time you ask.

CSS imported from a page script is loaded with it, and shared code between scripts is split into chunks that are preloaded. A new page script is picked up by `harmony dev` on its own.

### Bundles without index.js

A page that shouldn't load `src/index.js` can have a bundle of its own. Add it to `build.rollupOptions.input` in `vite.config.js`:

```js
export default tirian({
    build: {
        rollupOptions: {
            input: { "shop-theme": path.resolve("src/ShopTheme/main.js") },
        },
    },
});
```

```php
<?= Assets::SiteEntryTags("shop-theme") ?>
```

It prints the CSS of everything the bundle imports first, so its own CSS wins. Restart `./harmony dev` after changing `vite.config.js`.

### Views

A page script can also export a `View`, which `tirian.Start()` starts:

```js
// frontend/src/JS/Views/Notes.js
import "../../Css/Views/Notes.css";
import { PageData, View } from "tirian";

export default class Notes extends View {
    async init() {
        this.notes = PageData("notes");
        window.addEventListener("resize", () => this.Layout(), { signal: this.signal });
    }

    // only when something needs more than the signal
    destroy() {
        super.destroy();
        this.socket.close();
    }
}
```

Both kinds work on any site. The [page router](../Backend/Plugins/PageRouter.md) needs this one, since it has to start and stop pages without reloading. Pass `this.signal` to listeners on `window` and `document`, it takes them off again when the page goes away. Listeners on the page's own elements go away with it.

## Starting Tirian

```js
// frontend/src/index.js
import "tirian/css/index.css";
import "tirian/icons/lucide.css";
import "./Css/Vars.css";
import { Tirian } from "tirian";

const tirian = new Tirian();
tirian.Start();

// your own things go here
```

That's what a new site starts with. `tirian.Start()` sets up everything Tirian has: [islands](Islands.md), [the site's own icons](Icons.md#your-own-icons), the [dev menu](../Guide/DebugPanel.md), [tooltips, brand icons and the rest of the UI](UI/Index.md). It also picks up elements that are added to the page later.

The bigger parts, like tooltips, are only downloaded once a page uses them. React and Svelte are only in the build when they're turned on in `tirian.json`.

Options are set before `Start()`:

```js
const tirian = new Tirian();
tirian.react = { wrap };
tirian.svelte = { context };
tirian.dragScroll = true;
tirian.Start();
```

| Option | What it does |
| --- | --- |
| `react`, `svelte` | See [wrapping every island](Islands.md#wrapping-every-island). |
| `dragScroll` | `true` turns on [drag scrolling](UI/DragScroll.md). |

## CSS

`Tirian` brings the variables and the CSS for Tirian's own UI, like toasts and overlays, so there's nothing to import for those.

`tirian/css/index.css` is optional. It has the base styles for plain elements, like links, buttons and inputs. Leave it out if the site styles those itself.

It's all in a `tirian` cascade layer, so any of your own CSS wins over it without fighting specificity.

CSS can have [functions and mixins](CssFunctions.md), and nested rules.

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
    --t-shadow: 0 5px 20px rgba(0, 0, 0, 0.4);
}
```

## The package

| Import | What's in it |
| --- | --- |
| `tirian` | `Tirian`, `D2`, `View`, `PageData`, [`HasPermission`](../Backend/Permissions.md#in-js), `Icons`, `TirianIcons`, `SearchableDropdown`, `PaginationEl` and the request functions. |
| `tirian/requests` | [Requests](Requests.md) on their own. |
| `tirian/ui` | [Toasts, overlays, modals, loaders, orderable lists, dropdowns, the lightbox, image cropping, the colour picker and the bug reporter](UI/Index.md). |
| `tirian/elements/*` | Custom elements, imported one by one. The [image drag area](UI/ImageDragArea.md), the [markdown editor](UI/TextEditor.md) and the [Unicorn Studio player](UI/UnicornStudio.md) are there. |
| `tirian/utils` | Small helpers, url params and HTML sanitizing, see [below](#utilities). |
| `tirian/markdown` | [Markdown](Markdown.md) to clean HTML. |
| `tirian/user-text` | [What users wrote](../Backend/Plugins/UserText.md#in-the-editor) as HTML, from the server. |
| `tirian/react` | React [islands](Islands.md). |
| `tirian/svelte` | Svelte [islands](Islands.md). |
| `tirian/page-router` | The [page router](../Backend/Plugins/PageRouter.md). |
| `tirian/translations` | The active language and a language picker's functions, with the [Translations plugin](../Backend/Plugins/Translations.md). |
| `tirian/weblate` | Linking a Weblate account, with [WeblateConnector](../Backend/Plugins/WeblateConnector.md#linking-accounts). |
| `tirian/islands` | The shared island element, for [another framework](Islands.md#another-framework). |
| `tirian/vite` | The Vite config. |
| `tirian/css/*` | The stylesheets. |
| `tirian/icons/*` | The [icon packs](Icons.md). |

[D2](D2.md) is the DOM helper for building elements in JS. A site can also have a [service worker](ServiceWorkers.md).

## Utilities

From `tirian/utils`:

| Function | What it does |
| --- | --- |
| `debounce(fn, ms)` | Calls `fn` once calls stop for `ms`. |
| `new Polling(seconds, callback)` | Runs `callback` right away and then every `seconds`, but not while the tab is hidden. `forceRun()` runs it now, `destroy()` stops it. |
| `RandomString(length)` | Random letters and numbers. Not for anything secret. |
| `Timings` | Times your own JS for the [dev menu](../Guide/DebugPanel.md#client-timings). |
| `groupBy(items, callback)` | `Map.groupBy`, for browsers that don't have it yet. |
| `removeItemOnce(array, item)`, `removeItemAll(array, item)` | Removes an item from an array in place. |
| `IsJsonString(text)` | Whether a string parses as JSON. |
| `timeAgo(date)`, `timeAgoApprox(date)`, `timeAgoLarge(date)` | "3 hours ago", "around 3 hours ago", "4 years 2 months ago". |
| `openDB`, `getFromDB`, `putInDB`, `deleteFromDB`, `cleanExpiredCache` | A small IndexedDB store, used by the request cache. |
| `getParam(key, fallback)`, `insertParam(key, value, push)`, `removeParam(key, push)` | Read and change query parameters without reloading. |
| `getSections(pattern)`, `setSections(pattern, values, push)`, `removeSection(pattern, key, push)` | The same for `{parts}` of the path: `getSections("/portfolio/{key}")` on `/portfolio/abc` is `{ key: "abc" }`, `null` when the path doesn't match. |
| `setHistory(push, replace)` | Swaps how the two above write history, for sites with their own client side router. The [page router](../Backend/Plugins/PageRouter.md) already does. |
| `setSamePage(check)` | For the same sites. `check(event)` gets the `popstate` event and returns whether it's still the same page, so [tabs](UI/Tabs.md) leave the rest to the router. |
| `GetSetting(key, fallback)`, `SetSetting(key, value)`, `OnSetting(key, callback)` | Settings saved in the visitor's browser, see below. |
| `SanitizeHTML(html, extra)` | Cleans user or markdown HTML with DOMPurify, see below. |
| `UTCify(date)` | A `Date` from the database's `2026-12-23 10:00:00`, which is UTC. `null` without a date. |
| `MinutesSeconds(seconds)` | `3:07`. |
| `hexToHSL(hex)`, `rgbToHsl(r, g, b)` | Colours to hue, saturation and lightness. The first gives 0-360 and 0-100, the second 0-1. |
| `getAverageRGB(image)` | The average colour of a loaded `<img>`, as `{ r, g, b }`. |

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
import { SanitizeHTML } from "tirian/utils";

element.innerHTML = SanitizeHTML(html);
```

For markdown there's [`Markdown()`](Markdown.md), which does this for you.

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
