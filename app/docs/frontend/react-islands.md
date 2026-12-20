---
title: React islands
order: 4
---

An island is a React component mounted into a server rendered page. The page stays PHP, and only the parts that need to be interactive are React.

## Setting up

Make the site with `--react`, or for an existing site, set `frontend.react` to `true` in `tirian.json` and add the packages:

```bash
cd frontend
npm install react react-dom
npm install -D @vitejs/plugin-react
```

Put components in `frontend/src/components/islands/` and mount them once in `src/index.js`:

```js
// frontend/src/index.js
import { MountIslands } from "tirian/react";

MountIslands(import.meta.glob("./components/islands/**/*.jsx"));
```

`harmony new --react` adds the packages and the config but not this line, so add it yourself.

The glob is lazy, so each component is only downloaded on pages that use it. Pass `{ eager: true }` to `import.meta.glob` to bundle them all up front instead.

## Using one

An island is named by its path under `islands/`, without the extension:

| File | Name |
| --- | --- |
| `components/islands/NoteEditor.jsx` | `NoteEditor` |
| `components/islands/forms/Login.jsx` | `forms/Login` |

From a view:

```php
<?php View::ReactIsland("NoteEditor", ["id" => $note["ID"], "body" => $note["Body"]]); ?>
```

From JS with [D2](/frontend/d2):

```js
D2.ReactIsland("NoteEditor", { id: 5, body: "hello" });
```

The component gets the props as normal React props:

```jsx
// frontend/src/components/islands/NoteEditor.jsx
import { useState } from "react";

export default function NoteEditor({ id, body }) {
    const [text, setText] = useState(body);
    return <textarea value={text} onChange={(e) => setText(e.target.value)} />;
}
```

The island renders as a `<react-island>` element. A third argument to either function sets its class.

## Wrapping every island

To put every island inside the same providers (a theme, a store), pass `wrap`:

```js
import { createElement } from "react";
import { MountIslands } from "tirian/react";
import { ThemeProvider } from "./components/ThemeProvider.jsx";

MountIslands(import.meta.glob("./components/islands/**/*.jsx"), {
    wrap: (tree) => createElement(ThemeProvider, null, tree),
});
```

`src/index.js` is plain JS, so use `createElement` here instead of JSX.

## When something's wrong

If no component matches the name, or it fails to load, the island shows the error in place and logs it to the console instead of failing quietly. Removing a `<react-island>` from the page unmounts its component.
