---
title: Overlays and modals
order: 2
---

## Overlays

`Overlay` puts any element on top of the page with a backdrop:

```js
import { D2 } from "tirian";
import { Overlay } from "tirian/ui";

const panel = D2.Div("panel", () => {
    D2.Text("h2", "Settings");
    D2.Button("Close", "", () => overlay.remove());
});
const overlay = new Overlay(panel);
```

Clicking the backdrop or pressing Escape closes it. Set `overlay.allowclickoff = false` to stop both. Escape only closes the top overlay when several are open.

Position it with the second and third arguments: `new Overlay(el, "right", "top")`. Each adds a `hpos-*` and `vpos-*` class.

`onremove` runs as soon as it starts closing, however that happened: a click off, Escape, or `remove()`.

```js
overlay.onremove = () => {
    history.back();
};
```

## Modals

A titled box with buttons, built on an overlay:

```js
import { Modal, ModalButton, ModalIcon } from "tirian/ui";

const modal = new Modal("Delete note?", "This can't be undone.", [
    new ModalButton("Delete", () => {
        Delete(id);
        modal.close();
    }),
    new ModalButton("Cancel", () => modal.close()),
], new ModalIcon("trash", "#e5484d"));
```

The icon is optional, a name from the [default icon type](../Icons.md#in-js) and a colour.

## Loaders

```js
import { LoaderOverlay } from "tirian/ui";

const loader = new LoaderOverlay("Uploading...");
await Upload();
loader.remove();
```

`LoaderOverlay` covers the page with a spinner and text, and can't be closed by the visitor. `DoRequestWithLoader` does this around a request for you.

`LoaderPanelOverlay` is the same in a panel, with an optional progress bar:

```js
import { LoaderPanelOverlay } from "tirian/ui";

const loader = new LoaderPanelOverlay("Uploading...", true);
loader.SetProgress(0.4);
loader.SetText("Almost done...");
loader.remove();
```
