---
title: Service workers
order: 8
---

Put a service worker in `frontend/src/sw.js` and Tirian serves it from `/sw.js`, so it covers the whole site:

```js
// frontend/src/sw.js
self.addEventListener("push", (event) => {
    const data = event.data.json();
    event.waitUntil(self.registration.showNotification(data.title, { body: data.body }));
});
```

Nothing registers it for you. Do that when the site needs it:

```js
const registration = await navigator.serviceWorker.register("/sw.js");
```

It can import other files and packages, all of it ends up in one file. Imports from `tirian` itself won't work since those need a page, and `import()` doesn't work in service workers.

`harmony dev` rebuilds it when it or something it imports changes. The browser checks for a new version by itself, `/sw.js` is never cached without asking. Call `self.skipWaiting()` on `install` if a new version shouldn't wait for every tab to close.

Without a `sw.js` there's no `/sw.js` either, it's a normal 404.
