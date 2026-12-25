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

<div demo="Toasts"></div>

| Option | Default | What it does |
| --- | --- | --- |
| `theme` | `default` | `default`, `error`, `success`, `info` or `warning`. |
| `content` | `"Unknown"` | The text. Shown as text, not HTML. |
| `time` | from the theme | Seconds before it goes away. `-1` stays until clicked. |
| `buttons` | `{}` | Label => function. |

Clicking a toast closes it, but clicking one of its buttons leaves it open. Each theme has a default time and an icon, in `ToastThemes`, and errors stay until clicked.

## Your own themes

Add them to `ToastThemes`:

```js
import { PushToast, ToastThemes } from "tirian/ui";

ToastThemes.achievement = { time: 20, icon: "success" };
PushToast({ theme: "achievement", content: "First note!" });
```

`icon` is a key of `TirianIcons`, and a theme without one has no icon. For your own icon, add a key to `TirianIcons` and use that.

The toast gets the class `toasts__toast-achievement` to style it. `--toast-col` is the theme's colour, used by the icon and the bar along the top. The bar shows how much time is left, and stays full on toasts that don't go away by themselves.
