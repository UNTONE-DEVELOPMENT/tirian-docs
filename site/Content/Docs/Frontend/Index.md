---
title: Frontend
order: 25
description: Vite, page scripts and the tirian npm package.
---

Every site has a `frontend/` folder with its own `package.json`. It depends on `tirian`, the npm half of the framework, installed straight from `vendor/tirian/framework/frontend`, so the PHP and JS sides are always the same version.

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

`src/index.js` is in every page. On top of that, each view can have its own script in `src/JS/Views/`, named after the view, and `View::Asset()` loads it only on that page:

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

## CSS

```js
// frontend/src/index.js
import "tirian/css/index.css";
import "./vars.css";
import { InitDebugPanel } from "tirian/ui";

InitDebugPanel();
```

`tirian/css/index.css` has the base styles for toasts, overlays, buttons, inputs and the debug panel. It's all in a `tirian` cascade layer, so any of your own CSS wins over it without fighting specificity.

Change the look through the variables in `vars.css`:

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
| `tirian` | `D2` and the request functions. |
| `tirian/requests` | [Requests](Requests.md) on their own. |
| `tirian/ui` | [Toasts, overlays, modals, loaders and the debug panel](UI.md). |
| `tirian/utils` | Small helpers, see [below](#utilities). |
| `tirian/react` | React [islands](Islands.md). |
| `tirian/svelte` | Svelte [islands](Islands.md). |
| `tirian/islands` | The shared island element, for [another framework](Islands.md#another-framework). |
| `tirian/vite` | The Vite config. |
| `tirian/css/*` | The stylesheets. |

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
