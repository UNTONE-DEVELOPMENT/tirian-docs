---
title: Tabs
order: 4
---

Tabs work from attributes, there's no JS to write:

```html
<div otab-container="page" otab-default="posts">
    <button otab-button="posts">Posts</button>
    <button otab-button="about">About</button>

    <div otab-name="posts">...</div>
    <div otab-name="about" class="otab-hidden">...</div>
</div>
```

The open tab goes in the url as `?page=about`, so links and the back button work. The default tab isn't in there. Put `otab-hidden` on the tabs that start closed, so they don't show while the page loads.

The open tab's button has the class `otab-button-active`, how it looks is up to the site. An empty button gets the tab's name as its text.

Here's one that fades, stays out of the url and doesn't scroll:

<div demo="Tabs"></div>

## Attributes

These go on the container:

| Attribute | What it does |
| --- | --- |
| `otab-container` | The name in the url. Leave it empty to stay out of the url. |
| `otab-default` | The tab to start on. |
| `otab-animate` | Fades between tabs, in 200ms or the number you give it. Does nothing for visitors with reduced motion on. |
| `otab-delay` | Milliseconds to wait before showing the new tab. It has the class `otab-predelay-activated` right away. |
| `otab-height-max` | Keeps the container as high as its tallest tab. Leave `otab-hidden` off the tabs, it has to measure them. |
| `otab-no-history` | Doesn't change the url. |
| `otab-no-scroll` | Stays where it is when switching tabs. Without it the page goes back to the top, which is for tabs that are most of the page. |

Containers can go inside each other's tabs. A button belongs to the closest container around it, `otab-button-container="page"` points it at an outer one instead.

A tab with `otab-special="mobile-sidebar"` is always there on desktop, and a tab of its own below 800px.

## From JS

Both the container and the tab get a `page-open` event when a tab opens, and a container can be switched from JS:

```js
const container = document.querySelector("[otab-container='page']");
container.addEventListener("page-open", (e) => {
    console.log(e.tab);
});

container.switch("about");
container.switch("about", false); // without adding it to the url
container.currentTab;
```

Containers added to the page later work too, as long as their tabs and buttons are already inside.
