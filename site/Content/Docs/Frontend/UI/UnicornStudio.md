---
title: Unicorn Studio
order: 13
---

[Unicorn Studio](https://www.unicorn.studio) scenes are WebGL backgrounds. Tirian loads them but doesn't ship their runtime: it's proprietary, and a scene needs the version it was made with, so sites can be on different ones.

Get `unicornStudio.umd.js` from [hiunicornstudio/unicornstudio.js](https://github.com/hiunicornstudio/unicornstudio.js) and put it in your site's `public/js`. It's added to the page with a script tag the first time something needs it.

```js
import "tirian/elements/unicorn-player.js";
```

```html
<unicorn-player src="/unicorn/bars.json" width="1920" height="800"></unicorn-player>
```

These are the bars from [untone.org](https://untone.org):

<div demo="UnicornStudio" stacked></div>

| Attribute | What it does |
| --- | --- |
| `src` | The url of the scene's json. |
| `width`, `height` | The size in px, 1280 by 720 by default. |
| `fps` | 60 by default. |
| `scale` | The render scale, 1 by default. |
| `dpi` | 1 by default. |
| `fixed` | For a scene that stays in place while the page scrolls. |
| `lazy` | Loads the scene once it's scrolled near. |

It fires `ready` once the scene is there, or `failed` if it couldn't be added, like in a browser without WebGL2. Removing the element destroys its scene.

For your own element, `Unicorn.AddScene` takes the same options as `UnicornStudio.addScene` and returns the scene, or throws if it can't be added. Destroying it is up to you:

```js
import { Unicorn } from "tirian/elements/unicorn-player.js";

const scene = await Unicorn.AddScene({
    elementId: "header",
    filePath: "/unicorn/bars.json",
    fps: 60,
});
```

If the runtime is somewhere else, set `Unicorn.src` before the first scene is added.
