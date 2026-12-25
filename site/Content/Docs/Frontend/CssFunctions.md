---
title: CSS functions
order: 7
---

Tirian's CSS has functions and mixins, worked out while building. They're defined in any `.css` file in `frontend/src`, and work in all of the others:

```css
/* frontend/src/Css/Vars.css */
var --alpha(colour, amount) {
    color-mix(in srgb, var(colour) amount, transparent);
}

add --center(width) {
    max-width: width;
    margin-left: auto;
    margin-right: auto;
}
```

```css
/* frontend/src/Css/Views/Notes.css */
.notes {
    add: --center(720px);
    background: var(--alpha(--t-accent, 50%));
}
```

That ends up as:

```css
.notes {
    max-width: 720px;
    margin-left: auto;
    margin-right: auto;
    background: color-mix(in srgb, var(--t-accent) 50%, transparent);
}
```

There's nothing to import or turn on, and the order files are built in doesn't matter. CSS that doesn't use any of this comes out the way you wrote it.

| | Defined with | Used with | Gives |
| --- | --- | --- | --- |
| Function | `var --name(a, b) { ... }` | `var(--name(1px, 2px))` | One value, anywhere in a value. |
| Mixin | `add --name(a) { ... }` | `add: --name(1px);` | Its declarations, right where it's used. |

- Functions and mixins can use each other, and an argument can be a `var()` or another function.
- `add: --one(1px), --two();` uses several mixins at once.
- A mixin only has declarations in it, no nested rules.
- Names are shared by the whole site. When two files define the same one, the file that's last in the alphabet wins.
- A name that doesn't exist gives a warning in `harmony dev` and stays in the CSS as it is.

Definitions only go in plain `.css` files, Sass and the like can't read them. Your editor will probably mark them as mistakes, the build doesn't.

## Nesting

Nested rules just work. Vite turns them into flat ones for browsers that need it.

## Your own PostCSS plugins

Add them in `vite.config.js`, they run after the functions are worked out:

```js
// frontend/vite.config.js
import { tirian } from "tirian/vite";
import myPlugin from "./my-plugin.js";

export default tirian({
    css: {
        postcss: {
            plugins: [myPlugin()],
        },
    },
});
```

A separate `postcss.config.js` isn't read.
