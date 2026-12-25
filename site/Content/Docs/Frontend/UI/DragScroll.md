---
title: Drag scrolling
order: 14
---

Scrolling by grabbing the page and throwing it, like osu!'s song list. It's off by default, turn it on in `src/index.js`:

```js
const tirian = new Tirian();
tirian.dragScroll = true;
tirian.Start();
```

It works on the page and on anything in it that scrolls vertically, with a mouse or a pen. Touch keeps the browser's own scrolling. Sites that don't turn it on don't download it.

A click after a drag is ignored, so letting go over a link doesn't open it.

## Leaving things out

Text fields, dropdowns, the lightbox, the image cropper, the colour picker and the handles of [orderable lists](OrderableLists.md) are never dragged. For your own things, put `data-no-drag-scroll` on the element or anything around it:

```html
<canvas data-no-drag-scroll></canvas>
```

Text can't be selected by dragging over it while this is on, so put it on text people want to copy too.

## Horizontal scrollers

A carousel inside the page needs `data-axis-lock`. The first few pixels decide if a drag moves the carousel or the page, and it stays with that one:

```html
<div class="carousel" data-axis-lock>...</div>
```

While dragging, `<html>` has the class `drag-scrolling`.
