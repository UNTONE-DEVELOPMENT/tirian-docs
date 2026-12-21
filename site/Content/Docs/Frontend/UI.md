---
title: Toasts and overlays
order: 3
---

The UI pieces in `tirian/ui` are small and unstyled beyond the base CSS, so they fit whatever the site looks like.

```js
import { PushToast, Overlay, Modal, ModalButton, ModalIcon, LoaderOverlay } from "tirian/ui";
```

## Toasts

```js
PushToast({ theme: "success", content: "Saved" });

PushToast({
    theme: "error",
    content: "Couldn't save the note",
    buttons: {
        "Try again": () => Save(),
    },
});
```

| Option | Default | What it does |
| --- | --- | --- |
| `theme` | `default` | `default`, `error`, `success`, `info` or `warning`. |
| `content` | `"Unknown"` | The text. Shown as text, not HTML. |
| `time` | from the theme | Seconds before it goes away. `-1` stays until clicked. |
| `buttons` | `{}` | Label => function. |

Clicking a toast closes it. Each theme has a default time, in `ToastThemes`, and errors stay until clicked. Add your own theme there:

```js
import { ToastThemes } from "tirian/ui";

ToastThemes.achievement = { time: 20 };
PushToast({ theme: "achievement", content: "First note!" });
```

The toast gets the class `toasts__toast-achievement` to style it.

## Overlays

`Overlay` puts any element on top of the page with a backdrop:

```js
const panel = D2.Div("panel", () => {
    D2.Text("h2", "Settings");
    D2.Button("Close", "", () => overlay.remove());
});
const overlay = new Overlay(panel);
```

Clicking the backdrop or pressing Escape closes it. Set `overlay.allowclickoff = false` to stop both. Escape only closes the top overlay when several are open.

Position it with the second and third arguments: `new Overlay(el, "right", "top")`. Each adds a `hpos-*` and `vpos-*` class.

## Modals

A titled box with buttons, built on an overlay:

```js
const modal = new Modal("Delete note?", "This can't be undone.", [
    new ModalButton("Delete", () => {
        Delete(id);
        modal.close();
    }),
    new ModalButton("Cancel", () => modal.close()),
], new ModalIcon("trash", "#e5484d"));
```

The icon is optional, a Lucide icon name and a colour.

## Loaders

```js
const loader = new LoaderOverlay("Uploading...");
await Upload();
loader.remove();
```

`LoaderOverlay` covers the page with a spinner and text, and can't be closed by the visitor. `DoRequestWithLoader` does this around a request for you.

`LoaderPanelOverlay` is the same in a panel, with an optional progress bar:

```js
const loader = new LoaderPanelOverlay("Uploading...", true);
loader.SetProgress(0.4);
loader.SetText("Almost done...");
loader.remove();
```

## Debug panel

With `DEV=true`, every page carries the server's timings: the request, routing, each route key, the view, layouts, plugins and every query with its SQL. `InitDebugPanel()`, which every new site calls in `src/index.js`, shows them as a button in the corner with the total time. Click it for a timeline of each step, and hover a row for the details.

Outside dev nothing is sent and the panel doesn't show up. Api responses carry the same timings in a `timings` field in dev.

Add your own steps from PHP:

```php
use Tirian\Debug\Timings;

$timing = new Timings("render chart");
RenderChart();
$timing->Finish();
```
