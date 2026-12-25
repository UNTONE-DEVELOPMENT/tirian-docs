---
title: Dev menu
order: 3
---

With `DEV=true`, `tirian.Start()` puts a small round button in the bottom left of every page. It opens a menu:

| Button | |
| --- | --- |
| Server timings | Everything PHP did for this page and its api requests, with the page's total next to it. |
| Client timings | The same for the page's JavaScript. |
| Warnings | Config warnings. Only there when there are some, and the button turns yellow. |
| Admin | Goes to `/tirian/admin`, if the site has the [admin](../Backend/Plugins/Admin.md) and you can access it. |

An open panel stays open when the page reloads, until you close it.

Outside dev nothing is sent and the button doesn't show up. Only html pages get it, so a view that sends its own `Content-Type` (xml, json) comes out untouched. Api responses carry theirs in a `timings` field in dev.

## Server timings

Each step is a row with its name, a bar for when it ran, and how long it took. Click one for its description (the SQL, for a query) and where it was called from.

Anything under 0.1ms is hidden until you tick "Show minuscule timings", which is remembered. The client timings have it too.

The title is a dropdown. It starts on the page itself, and has every api request made with [`DoRequest`](../Frontend/Requests.md) since it loaded, newest first. With the [page router](../Backend/Plugins/PageRouter.md), the pages you were on before are in there too. It keeps the last 50 of each, until the page reloads.

Requests to another origin aren't in there, and neither are ones that answer with a plain string or come from `DoRequestCache`'s cache.

It starts with `boot`, which is Composer, `.env` and the config. After that come plugins, routing, each route key, the view, partials, layouts, queries, the cache and Discord webhooks.

Add your own steps from PHP:

```php
use Tirian\Debug\Timings;

$timing = new Timings("render chart");
RenderChart();
$timing->Finish();
```

`SetDescription()` takes html, so put anything from a user through `e()` first.

## Client timings

```js
import { Timings } from "tirian/utils";

const timing = new Timings("render chart");
RenderChart();
timing.End();
```

Every request made with [`DoRequest`](../Frontend/Requests.md) is in there by itself.

One that never ends is drawn up to the latest time there is.

## Your own buttons

```js
import { AddDevTool } from "tirian/ui";

AddDevTool("theme-builder", {
    "title": "Theme builder",
    "icon": "lucide-palette",
    "open": () => OpenThemeBuilder()
});
```

Call it before `tirian.Start()`. Outside dev it does nothing.

| Key | |
| --- | --- |
| `title` | The button's text. |
| `icon` | The icon's class. Optional, there's a default. |
| `detail` | Small text on the right of the button, or a function that returns it, which runs every time the menu opens. Optional. |
| `hidden` | `true` leaves the button out. Optional. |
| `waitForLoad` | `true` waits for the page to finish loading before opening it again after a reload. Optional. |
| `open` | Runs when it's clicked. |
| `link` | Goes to this url instead, as a normal link. |

If `open` gives back an element, it's shown as a panel: only one is open at a time, and it's opened again after a reload. It gets a `close` event when it's closed. `open` is given a function that closes it, and the tool's title:

```js
AddDevTool("grid", {
    "title": "Grid",
    "open": (close) => D2.Div("grid-panel", () => {
        D2.Button("Close", "", close);
    })
});
```
