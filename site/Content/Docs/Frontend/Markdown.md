---
title: Markdown
order: 6
---

`Markdown()` turns markdown into HTML you can put on the page. It renders with [marked](https://marked.js.org) and cleans the result with [`SanitizeHTML`](Index.md#sanitizehtml), so it's fine to use on text your users wrote.

```js
import { Markdown } from "tirian/markdown";

element.innerHTML = Markdown(post.Content);
element.innerHTML = Markdown(post.Content, { breaks: true, embeds: true });
```

<div demo="Markdown"></div>

`null` and `undefined` give an empty string.

## Options

| Option | Default | What it does |
| --- | --- | --- |
| `breaks` | `false` | Turns every new line into a `<br>`. |
| `tags` | none | Extra tags to allow, such as your own custom elements. |
| `attributes` | none | Extra attributes to allow. |
| `embeds` | `false` | Allows YouTube and Vimeo iframes. |

Cleaning also removes links and images that don't start with `http:` or `https:`, so relative links like `/about` lose their address.

## Only where you use it

marked is only downloaded by pages that import `tirian/markdown`.

## In PHP

To render on the server there's [`Markdown::Parse()`](../Backend/Routing/ContentViews.md#markdown). It's a separate renderer, so the output isn't exactly the same. For text that other people see, use [UserText](../Backend/Plugins/UserText.md).
