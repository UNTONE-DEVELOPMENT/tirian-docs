---
title: Icons
order: 5
---

Icons are fonts, so they're sized with `font-size` and coloured with `color`. Import the types the site uses in `index.js`, nothing else ends up in its build:

```js
import "tirian/icons/lucide.css";
import "tirian/icons/phosphor-fill.css";
```

A new site starts with `lucide.css`, delete the line if you don't want it. Importing several is fine, browsers only download a font once an icon from it is on the page.

## The packs

| Import | In html |
| --- | --- |
| `lucide-thin`, `lucide-light`, `lucide`, `lucide-bold` | `<i class="lucide-heart">`, `<i class="lucide-heart-bold">` |
| `phosphor-thin`, `phosphor-light`, `phosphor`, `phosphor-bold`, `phosphor-fill`, `phosphor-duotone` | `<i class="ph ph-heart">`, `<i class="ph-fill ph-heart">` |
| `iconoir`, `iconoir-solid` | `<i class="iconoir-heart">`, `<i class="iconoir-heart-solid">` |

<div demo="Icons"></div>

The names are the ones from [Lucide](https://lucide.dev/icons/), [Phosphor](https://phosphoricons.com) and [Iconoir](https://iconoir.com). For Lucide, `<i data-lucide="heart">` and `<i class="icon-heart">` work too.

## In JS

```js
D2.Icon("heart");                           // the default type
D2.IconExt("heart", Icons.Phosphor_Fill);   // this one only
D2.LucideIcon("heart");                     // always Lucide
D2.BaseIcon("ph-fill ph-heart");            // the classes yourself
```

The default is Lucide. `D2.IconButton`, `D2.IconOnlyButton` and `ModalIcon` use it as well. Change it in `index.js`, before `tirian.Start()`:

```js
import { D2, Icons, Tirian } from "tirian";

D2.IconDefault = Icons.Iconoir_Regular;
```

That only picks the class, the type's CSS still has to be imported.

## Your own icons

Put svgs in `frontend/src/Icons`. Each folder in there becomes a font, and its name is what the classes start with:

```
frontend/src/Icons/
  Anthera/
    Fox.svg             anthera-fox
    FoxPlus.svg         anthera-fox-plus
    Social/Osu.svg      anthera-social-osu
```

```html
<i class="anthera-fox"></i>
```

`tirian.Start()` loads them, and `harmony dev` rebuilds the font when an svg changes. Restart it after making the `Icons` folder for the first time.

Lines are turned into shapes, so an svg from Figma works as it is. Icons are one colour. White on top of another colour is cut out. Masks, clip paths and `<style>` tags in the svg are ignored.

In JS it's `D2.IconExt("fox", "anthera-{name}")`.

## Tirian's own icons

The lightbox, dropdowns and the rest of Tirian's UI have a small font of their own, so they work whichever pack the site uses. To swap one, change its class in `index.js`:

```js
import { TirianIcons } from "tirian";

TirianIcons.close = "ph ph-x";
```

They are `close`, `search`, `zoom-in`, `zoom-out`, `previous`, `next`, `loading`, `image`, `video`, `audio`, `upload`, `dev`, `server`, `computer`, `warning`, `admin`, `info`, `success` and `error`. `D2.TirianIcon("close")` makes one, and in html it's `<i class="tirian-close">`. Changing `TirianIcons` doesn't change the ones written in html.

## Brand icons

Logos are the exception, those are svgs from [simple-icons](https://simpleicons.org):

```html
<i brand="github"></i>
```

<div demo="BrandIcons"></div>

`tirian.Start()` swaps the element for an inline `<svg class="brand-icon">`. In JS it's `D2.BrandIcon("github")`. Names are simple-icons slugs: lowercase letters and numbers, like `bluesky`, `lastdotfm`, `osu`. `simple-icon="github"` works too.

They're as big as the text around them and the same colour. When you give them another size, do it for both, so the page doesn't jump when the svg arrives:

```css
.brand-icon, [brand] {
    width: 24px;
    height: 24px;
}
```

The build copies every logo into `public/dist/brand-icons-<version>/`, about 15 MB on disk, and a page only downloads the ones it shows.

LinkedIn is built in, simple-icons doesn't have it anymore. Add any other missing logo before `tirian.Start()`:

```js
import { AddBrandIcon } from "tirian/ui";

AddBrandIcon("untone", '<svg viewBox="0 0 24 24" ...>...</svg>');
```
