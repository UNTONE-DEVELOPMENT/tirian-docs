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
npm install react react-dom
npm install -D @vitejs/plugin-react
```

For Svelte:

```bash
cd frontend
npm install svelte
npm install -D @sveltejs/vite-plugin-svelte
```

Put components in `frontend/src/components/islands/` and mount them once in `src/index.js`:

```js
// frontend/src/index.js
import { MountIslands } from "tirian/react";

MountIslands(import.meta.glob("./components/islands/**/*.jsx"));
```

```js
// frontend/src/index.js
import { MountIslands } from "tirian/svelte";

MountIslands(import.meta.glob("./components/islands/**/*.svelte"));
```

With both, import them under different names:

```js
import { MountIslands as MountReact } from "tirian/react";
import { MountIslands as MountSvelte } from "tirian/svelte";

MountReact(import.meta.glob("./components/islands/**/*.jsx"));
MountSvelte(import.meta.glob("./components/islands/**/*.svelte"));
```

`harmony new --react` and `--svelte` add the packages and the config but not these lines, so add them yourself.

The glob is lazy, so each component is only downloaded on pages that use it. Pass `{ eager: true }` to `import.meta.glob` to bundle them all up front instead.

Svelte islands need Svelte 5.

## Using one

An island is named by its path under `islands/`, without the extension:

| File | Name |
| --- | --- |
| `components/islands/NoteEditor.jsx` | `NoteEditor` |
| `components/islands/forms/Login.svelte` | `forms/Login` |

From a view:

```php
<?php View::ReactIsland("NoteEditor", ["id" => $note["ID"], "body" => $note["Body"]]); ?>
<?php View::SvelteIsland("forms/Login", ["next" => "/notes"]); ?>
```

From JS with [D2](d2.md):

```js
D2.ReactIsland("NoteEditor", { id: 5, body: "hello" });
D2.SvelteIsland("forms/Login", { next: "/notes" });
```

`View::Island($type, ...)` and `D2.Island(type, ...)` do the same thing with the framework passed in, so `View::Island("svelte", "forms/Login")` is the same as `View::SvelteIsland("forms/Login")`.

The component gets the props as normal props:

```jsx
// frontend/src/components/islands/NoteEditor.jsx
import { useState } from "react";

export default function NoteEditor({ id, body }) {
    const [text, setText] = useState(body);
    return <textarea value={text} onChange={(e) => setText(e.target.value)} />;
}
```

```svelte
<!-- frontend/src/components/islands/forms/Login.svelte -->
<script>
    let { next } = $props();
</script>

<a href={"/login?next=" + next}>Log in</a>
```

The island renders as a `<react-island>` or `<svelte-island>` element. A third argument to any of these functions sets its class.

## Wrapping every island

For React, to put every island inside the same providers (a theme, a store), pass `wrap`:

```js
import { createElement } from "react";
import { MountIslands } from "tirian/react";
import { ThemeProvider } from "./components/ThemeProvider.jsx";

MountIslands(import.meta.glob("./components/islands/**/*.jsx"), {
    wrap: (tree) => createElement(ThemeProvider, null, tree),
});
```

`src/index.js` is plain JS, so use `createElement` here instead of JSX.

For Svelte, pass `context` instead. Every island can read it with `getContext`:

```js
import { MountIslands } from "tirian/svelte";
import { theme } from "./theme.svelte.js";

MountIslands(import.meta.glob("./components/islands/**/*.svelte"), {
    context: new Map([["theme", theme]]),
});
```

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
