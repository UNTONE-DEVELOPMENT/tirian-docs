---
title: Islands
order: 4
---

An island is a React or Svelte component mounted into a server rendered page. The page stays PHP, and only the parts that need to be interactive are components.

Both work the same way. They share one island element, and each framework only adds how to mount and unmount. A site can use React, Svelte, or both.

## Setting up

Make the site with `--react` or `--svelte`. For an existing site, set `frontend.react` or `frontend.svelte` to `true` in `tirian.json` and add the packages.

For React:

```bash
cd frontend
bun add react react-dom
bun add -d @vitejs/plugin-react
```

For Svelte:

```bash
cd frontend
bun add svelte
bun add -d @sveltejs/vite-plugin-svelte
```

Put components in `frontend/src/JS/Islands/`, as `.jsx`, `.tsx` or `.svelte`. [`tirian.Start()`](Index.md#starting-tirian) finds and mounts them, there's nothing else to add. Restart `./harmony dev` after changing `tirian.json`.

Each component is only downloaded on pages that use it. A framework that's not turned on in `tirian.json` isn't in the build at all.

Svelte islands need Svelte 5.

## Using one

An island is named by its path under `Islands/`, without the extension:

| File | Name |
| --- | --- |
| `JS/Islands/NoteEditor.jsx` | `NoteEditor` |
| `JS/Islands/Forms/Login.svelte` | `Forms/Login` |

From a [view](../Backend/Routing/Views.md#islands):

```php
<?php View::ReactIsland("NoteEditor", ["id" => $note["ID"], "body" => $note["Body"]]); ?>
<?php View::SvelteIsland("Forms/Login", ["next" => "/notes"]); ?>
```

From JS with [D2](D2.md):

```js
D2.ReactIsland("NoteEditor", { id: 5, body: "hello" });
D2.SvelteIsland("Forms/Login", { next: "/notes" });
```

`View::Island($type, ...)` and `D2.Island(type, ...)` do the same thing with the framework passed in, so `View::Island("svelte", "Forms/Login")` is the same as `View::SvelteIsland("Forms/Login")`.

The component gets the props as normal props:

```jsx
// frontend/src/JS/Islands/NoteEditor.jsx
import { useState } from "react";

export default function NoteEditor({ id, body }) {
    const [text, setText] = useState(body);
    return <textarea value={text} onChange={(e) => setText(e.target.value)} />;
}
```

```svelte
<!-- frontend/src/JS/Islands/Forms/Login.svelte -->
<script>
    let { next } = $props();
</script>

<a href={"/login?next=" + next}>Log in</a>
```

The island renders as a `<react-island>` or `<svelte-island>` element. A third argument to any of these functions sets its class.

## Wrapping every island

For React, to put every island inside the same providers (a theme, a store), set `wrap`:

```js
import { createElement } from "react";
import { Tirian } from "tirian";
import { ThemeProvider } from "./components/ThemeProvider.jsx";

const tirian = new Tirian();
tirian.react = {
    wrap: (tree) => createElement(ThemeProvider, null, tree),
};
tirian.Start();
```

`src/index.js` is plain JS, so use `createElement` here instead of JSX.

For Svelte, set `context` instead. Every island can read it with `getContext`:

```js
import { Tirian } from "tirian";
import { theme } from "./theme.svelte.js";

const tirian = new Tirian();
tirian.svelte = {
    context: new Map([["theme", theme]]),
};
tirian.Start();
```

## Islands in another folder

Islands that aren't in `JS/Islands/` are mounted with `MountIslands`, next to `tirian.Start()`. Both work together:

```js
// frontend/src/index.js
import { Tirian } from "tirian";
import { MountIslands } from "tirian/react";

const tirian = new Tirian();
tirian.Start();
MountIslands(import.meta.glob("./Shop/Islands/**/*.jsx"));
```

Svelte's is in `tirian/svelte`. It takes the same options as `tirian.react` and `tirian.svelte`, so `{ wrap }` or `{ context }`. Names are the path after the last `Islands/`, or the path from `src/index.js` when there's no folder called that.

## When something's wrong

If no component matches the name, or it fails to load, the island shows the error in place and logs it to the console instead of failing quietly. Removing an island from the page unmounts its component.

## Another framework

The island element lives in `tirian/islands`. A framework only needs a mount and an unmount:

```js
import { DefineIsland } from "tirian/islands";

DefineIsland("vue-island", modules, {
    mount(el, Component, props) {
        // return whatever unmount needs
    },
    unmount(handle) {
    },
});
```

`View::Island("vue", ...)` and `D2.Island("vue", ...)` then work for it without any changes.
