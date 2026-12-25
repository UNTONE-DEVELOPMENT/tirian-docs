---
title: Tooltips
order: 5
---

```html
<a href="https://github.com/me" tooltip="GitHub">...</a>
```

<div demo="Tooltips"></div>

Any element with a `tooltip` attribute gets a [tippy](https://atomiks.github.io/tippyjs/) tooltip, including elements added to the page later. Tippy and its CSS are only downloaded once a page actually has one, so pages without tooltips pay nothing for them.

## Placement

```html
<a href="https://github.com/me" tooltip="GitHub" tooltip-placement="bottom">...</a>
```

Tooltips show on top by default. `tooltip-placement` takes any [tippy placement](https://atomiks.github.io/tippyjs/v6/all-props/#placement).

## Changing the text

Set `tooltip` again and the existing tooltip gets the new text:

```js
button.setAttribute("tooltip", "Copied!");
```

An empty `tooltip=""` turns the tooltip off until it gets text again.

The `tooltip` attribute is removed once it has been read, so don't use it to look elements up or to read the text back.
