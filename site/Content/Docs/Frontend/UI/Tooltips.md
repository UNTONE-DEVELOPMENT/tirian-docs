---
title: Tooltips
order: 5
---

```html
<a href="https://github.com/me" tooltip="GitHub">...</a>
```

Any element with a `tooltip` attribute gets a [tippy](https://atomiks.github.io/tippyjs/) tooltip, including elements added to the page later. Tippy and its CSS are only downloaded once a page actually has one, so pages without tooltips pay nothing for them.
