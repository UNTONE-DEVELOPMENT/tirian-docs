---
title: Lightbox
order: 7
---

Full screen images with zooming, dragging and pinching, built on [PhotoSwipe](https://photoswipe.com). It works by itself on any image with the class, including ones added later:

```html
<img class="lightbox" src="/photo.webp" alt="A photo">
<img class="lightbox" src="/small.webp" data-lightbox-src="/full.webp" data-lightbox-caption="Taken in May">
```

<div demo="Lightbox"></div>

## Several images

For more than one, open it yourself with the index to start on:

```js
import { Lightbox } from "tirian/ui";

Lightbox.open([
    { src: "/1.webp", thumb: "/1-small.webp", alt: "", caption: "First", width: 1920, height: 1080 },
    { src: "/2.webp" },
], 0);
```

Only `src` is needed. Without `width` and `height` the size is read once the image has loaded. A caption is shown as text, not HTML. Pass an element instead of a string for anything more. [`Media::LightboxItem`](../../Backend/Plugins/Media.md#showing-them) makes these items from uploaded images.

A third argument takes any [PhotoSwipe option](https://photoswipe.com/options/). `open` is async and returns the PhotoSwipe instance, or `null` if there was nothing to open or one is already open.

PhotoSwipe and the CSS are only downloaded the first time a lightbox opens. The buttons use [Tirian's own icons](../Icons.md#tirians-own-icons).
