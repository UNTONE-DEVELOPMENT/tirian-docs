---
title: Markdown editor
order: 11
---

A markdown editor with a toolbar and a preview, it's [TOAST UI Editor](https://ui.toast.com/tui-editor) underneath. Import it in the scripts of the pages that use it:

```js
import "tirian/elements/advanced-text-field-v2.js";

const field = document.createElement("advanced-text-field-v2");
field.setAttribute("height", "400px");
outer.appendChild(field);
field.setContent("**hello**");

const text = field.getContent();
```

| Attribute | What it does |
| --- | --- |
| `height` | `300px` by default. |
| `preview-style` | `vertical` puts the preview next to the text, `tab` behind a tab. `vertical` by default. |
| `no-autofocus` | The editor doesn't take focus when it loads or when `setContent` fills it. |

The editor is only downloaded once one is on the page. A `finishevent` event fires when it's ready. `setContent` works before that too, `getContent` is empty until then. There's no change event.

Images and links take urls only, there's no file upload. The editor uses its dark theme, set your site's colours on its `toastui-editor-` classes.

Change the loading text with `SetStrings`:

```js
import AdvancedTextFieldV2 from "tirian/elements/advanced-text-field-v2.js";

AdvancedTextFieldV2.SetStrings({ loading: "Getting the editor..." });
```
