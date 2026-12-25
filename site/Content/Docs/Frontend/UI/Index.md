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
| [Pagination](Pagination.md) | Page buttons that stay in the url. |
| [Bug and feedback reporter](Feedback.md) | Picking a part of the page and reporting on it. |
| [Markdown editor](TextEditor.md) | A text field with a toolbar and a preview. |
| [Colour picker](ColourPicker.md) | A popup to pick a colour from. |
| [Unicorn Studio](UnicornStudio.md) | WebGL scenes. |
| [Drag scrolling](DragScroll.md) | Scrolling by grabbing the page, off by default. |

The ones you use from JS are in `tirian/ui`:

```js
import { PushToast, Overlay, Modal } from "tirian/ui";
```

The ones that work from attributes or a class, like tabs and tooltips, are started by [`tirian.Start()`](../Index.md#starting-tirian).

## Lazy images

Every `img.lazy` with a `data-src` loads once it's scrolled near, also ones added later. That's what `D2.LazyImage` makes.

## Growing textareas

Every textarea grows with its text. Put `no-autosize` on it, or on anything around it, to leave it alone. After setting its `value` from JS, tell it:

```js
import { UpdateAutosize } from "tirian/ui";

input.value = "";
UpdateAutosize(input);
```

<div demo="Autosize"></div>

## Elements added later

`OnPageChange` is for your own things that work from attributes. It runs right away, and again every time something is added to the page:

```js
import { OnPageChange } from "tirian/ui";

OnPageChange(() => {
    for (const el of document.querySelectorAll("[copy]:not([copy-ready])")) {
        el.setAttribute("copy-ready", "");
        el.addEventListener("click", () => Copy(el));
    }
});
```

It runs a lot, so mark what you've already done.
