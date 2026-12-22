---
title: Toasts
order: 1
---

```js
import { PushToast } from "tirian/ui";

PushToast({ theme: "success", content: "Saved" });

PushToast({
    theme: "error",
    content: "Couldn't save the note",
    buttons: {
        "Try again": () => Save(),
    },
});
```

| Option | Default | What it does |
| --- | --- | --- |
| `theme` | `default` | `default`, `error`, `success`, `info` or `warning`. |
| `content` | `"Unknown"` | The text. Shown as text, not HTML. |
| `time` | from the theme | Seconds before it goes away. `-1` stays until clicked. |
| `buttons` | `{}` | Label => function. |

Clicking a toast closes it. Each theme has a default time, in `ToastThemes`, and errors stay until clicked.

## Your own themes

Add them to `ToastThemes`:

```js
import { PushToast, ToastThemes } from "tirian/ui";

ToastThemes.achievement = { time: 20 };
PushToast({ theme: "achievement", content: "First note!" });
```

The toast gets the class `toasts__toast-achievement` to style it.
