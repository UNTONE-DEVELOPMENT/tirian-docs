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

<div demo="Overlay"></div>

Clicking the backdrop or pressing Escape closes it. Escape only closes the top overlay when several are open.

The full arguments are `new Overlay(element, hpos, vpos, closeable, options)`:

- `hpos` and `vpos` position it, both `"center"` by default. Each adds a `hpos-*` or `vpos-*` class.
- `closeable` adds a close button in the top right. Its label is `Overlay.strings.close`.
- `options.dismissable` is `true` by default. `false` stops the backdrop and Escape, the close button still works. You can also set `overlay.dismissable` later.
- `options.onDismiss` runs when the visitor closed it.

```js
const overlay = new Overlay(panel, "right", "top", true, {
    dismissable: false,
    onDismiss: () => history.back(),
});
```

`onremove` runs once, as soon as it starts closing, however that happened. `onDismiss` only runs when the visitor closed it (close button, backdrop or Escape), after `onremove`. Calling `remove()` yourself doesn't count.

```js
overlay.onremove = () => {
    URL.revokeObjectURL(url);
};
```

Focus moves into the overlay, Tab stays inside it, and focus goes back to where it was when it closes.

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

<div demo="Modal"></div>

A button takes a third argument, `{ style, focused }`. `style` adds classes, `"cta"` for the main action or `"danger"` for a destructive one. `focused` gives that button focus when the modal opens.

```js
new ModalButton("Delete", Delete, { style: "danger" });
new ModalButton("Keep it", () => modal.close(), { focused: true });
```

The fifth argument of `Modal` is passed to its overlay as options: `new Modal(title, description, buttons, null, { dismissable: false })`.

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

<div demo="Loader"></div>
