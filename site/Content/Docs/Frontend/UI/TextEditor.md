---
title: Markdown editor
order: 11
---

A markdown editor with a toolbar and a preview, it's [TOAST UI Editor](https://ui.toast.com/tui-editor) underneath. Import it in the scripts of the pages that use it:

```js
import "tirian/elements/advanced-text-field-v2.js";

const field = document.createElement("advanced-text-field-v2");
field.setAttribute("height", "700px");
outer.appendChild(field);
field.setContent("**hello**");

const text = field.getContent();
```

<div demo="TextEditor" stacked></div>

| Attribute | What it does |
| --- | --- |
| `height` | The height it starts at, `500px` by default. |
| `preview-style` | `vertical` puts the preview next to the text, `tab` behind a tab. `vertical` by default. |
| `user-text` | The preview comes from the server, for [UserText](../../Backend/Plugins/UserText.md#in-the-editor). The value is the classes to put on it. |
| `no-autofocus` | The editor doesn't take focus when it loads or when `setContent` fills it. |

The editor is only downloaded once one is on the page. A `finishevent` event fires when it's ready. `setContent` works before that too, `getContent` is empty until then. There's no change event.

Visitors can drag the bar under the editor to resize it, or use the up and down arrow keys on it. The height is remembered in their browser per page, and per `id` if the editor has one. Double clicking the bar goes back to the starting height. The bar uses the text colour, set `--editor-resize-col` to change it.

Images and links take urls only, there's no file upload. The editor uses its dark theme, set your site's colours on its `toastui-editor-` classes.

Change the texts with `SetStrings`:

```js
import AdvancedTextFieldV2 from "tirian/elements/advanced-text-field-v2.js";

AdvancedTextFieldV2.SetStrings({ loading: "Getting the editor...", resize: "Drag to resize" });
```
