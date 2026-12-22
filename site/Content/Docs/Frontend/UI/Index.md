---
title: UI
order: 10
description: Toasts, overlays, dropdowns and the other pieces that ship with Tirian.
---

The UI pieces in Tirian are small and unstyled beyond the base CSS, so they fit whatever the site looks like.

| Page | What's in it |
| --- | --- |
| [Toasts](Toasts.md) | Short messages that go away on their own. |
| [Overlays and modals](Overlays.md) | Anything on top of the page, boxes with buttons, and loaders. |
| [Dropdowns](Dropdowns.md) | Menus, a select with a search box, and the list inside it. |
| [Tabs](Tabs.md) | Tabs that work from attributes and stay in the url. |
| [Tooltips](Tooltips.md) | A `tooltip` attribute for any element. |
| [Orderable lists](OrderableLists.md) | Lists you reorder by dragging. |
| [Lightbox](Lightbox.md) | Full screen images. |
| [Image drag area and cropping](ImageDragArea.md) | Picking files, with previews and a crop popup. |

The ones you use from JS are in `tirian/ui`:

```js
import { PushToast, Overlay, Modal } from "tirian/ui";
```

The ones that work from attributes or a class, like tabs and tooltips, are started by [`StartTirian()`](../Index.md#starttirian).
