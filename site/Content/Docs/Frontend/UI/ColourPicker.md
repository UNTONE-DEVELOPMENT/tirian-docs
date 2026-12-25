---
title: Colour picker
order: 12
---

A popup with a colour box, a hue slider and a hex input. It opens from a button you give it, so the swatch and anything around it are yours.

```html
<button type="button" id="accent" class="swatch"></button>
```

```js
import { ColourPicker } from "tirian/ui";

const button = document.getElementById("accent");
button.style.background = "#ff66aa";

const picker = new ColourPicker(button, "#ff66aa", (hex) => {
    button.style.background = hex;
});
```

<div demo="ColourPicker"></div>

The callback runs when the visitor changes the colour. Colours come back as lowercase `#rrggbb`.

| | |
| --- | --- |
| `picker.value` | The current colour. |
| `picker.setValue("#fff")` | Changes it without running the callback. |
| `picker.pick(text)` | For something the visitor typed into your own input. Runs the callback if it's a colour (`#rgb` or `#rrggbb`, the `#` is optional), otherwise returns `false` and changes nothing. |
| `picker.open(focusInput)` | Opens the popup. Pass `false` to leave focus where it is. |
| `picker.close()` | Closes it. |
| `picker.destroy()` | Takes the popup off the page, for example when a React component unmounts. |

If the button is gone after the page router changes page, the picker destroys itself.

The label above the hex input is `ColourPicker.strings.hex`.
