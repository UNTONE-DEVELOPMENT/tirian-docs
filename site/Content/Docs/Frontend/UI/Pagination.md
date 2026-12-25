---
title: Pagination
order: 9
---

Buttons for the pages of a list. It only does the buttons and the url, loading the page is up to you.

```html
<pagination-el id="pages" link-id="page"></pagination-el>
```

```js
const PER_PAGE = 50;
const pages = document.getElementById("pages");

pages.addEventListener("page", (e) => {
    LoadList(e.page * PER_PAGE);
});
pages.initialize(PER_PAGE, 1200);
```

<div demo="Pagination"></div>

`link-id` is its name in the url, so this one is `?page=3`. Page numbers in JS start at 0, the url and the buttons start at 1.

| Attribute | What it does |
| --- | --- |
| `link-id` | The name in the url. Ones with the same `link-id` always show the same page, for buttons above and below a list. |
| `buttons` | How many numbers to show, 7 by default. Small screens get two less. |

| Name | What it does |
| --- | --- |
| `initialize(perPage, total, options)` | Shows the buttons, opens the page in the url and sends a `page` event for it. |
| `setTotal(total)` | Changes how many items there are, after a search for example. |
| `setPage(page)` | Shows another page as the current one. It sends nothing and leaves the url alone. |
| `UrlPage()` | The page the url asks for, 0 without one. |
| `page` | The current page. |

Call these on one of the linked ones, the others follow. The `page` event is sent by the one that was used, so listen on all of them. It's hidden while the total is 0.

`initialize` has two options:

| Option | Default | What it does |
| --- | --- | --- |
| `reset` | `false` | Goes back to the first page and takes it out of the url, for a new search. |
| `broadcast` | `true` | `false` sends no `page` event, for when that page is loaded already. |

To load the first list and its total in one request, ask for `UrlPage()` first:

```js
const list = await LoadList(pages.UrlPage() * PER_PAGE);
pages.initialize(PER_PAGE, list.total, { broadcast: false });
```

The labels of the arrows are in `PaginationEl.strings`, from `tirian`. Change them before `initialize`.
