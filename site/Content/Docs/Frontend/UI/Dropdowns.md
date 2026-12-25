---
title: Dropdowns
order: 3
---

```html
<button dropdown-button="post-menu">More</button>

<div class="dropdown-content dropdown-menu" dropdown="post-menu" dropdown-pos="bottom right">
    <button type="button" class="dropdown-menu-item" dropdown-close>Report</button>
</div>
```

<div demo="Dropdown"></div>

The button opens the element with the same name. Clicking off it or pressing Escape closes it, and only one is open at a time. Several buttons can open the same dropdown. Use a `<button>`, anything else is made to work with Tab, Enter and Space.

| Attribute | What it does |
| --- | --- |
| `dropdown-button="id"` | Opens the dropdown with that id. |
| `dropdown-pos` | Where it goes, `bottom right` or any [floating-ui placement](https://floating-ui.com/docs/computePosition#placement) like `right-start`. `bottom-start` by default. It flips when there's no room. |
| `dropdown-close` | On something inside, closes it when clicked. |
| `dropdown-inline` | Leaves it where it is in the page. Without this it's moved to the body while it's open, so nothing can cover it. |
| `open-layer` | Darkens the page behind it. Small screens always do. |

`dropdown-content` is the panel, which becomes a sheet at the bottom on phones unless it has `no-mobile-dropdown`. Leave the class out to style it yourself, an open one has the class `jsdropdown-open`.

## From JS

```js
import { Dropdown } from "tirian/ui";

const dropdown = new Dropdown(panel, button);
dropdown.open();
dropdown.close();
dropdown.destroy();
```

The panel gets an `open` and a `close` event. `CloseDropdowns()` closes whichever is open, for sites with their own router.

## Searchable dropdown

A select with a search box. In JS, `D2.Dropdown` is the short way:

```js
import { D2 } from "tirian";

const currency = D2.Dropdown([
    { name: "Pound", value: "GBP" },
    { name: "Euro", value: "EUR" },
], "GBP", true, (value) => Save(value));

currency.value;
```

<div demo="SearchableDropdown"></div>

Or put the element in the page and fill it:

```html
<searchable-dropdown id="sort" searchable="false" placeholder="Sort by"></searchable-dropdown>
```

```js
document.getElementById("sort").create([
    { category: "Date" },
    { Name: "Newest", Key: "new" },
    { Name: "Oldest", Key: "old" },
], "Name", null, "", (item) => Sort(item.Key));
```

The arguments are the items, the field to show, the index that's selected (`null` shows the `placeholder`, categories don't count), a text that always stays on the button, and the callback. The callback also runs for the default one. `searchable="false"` takes the search box away, typing then jumps to a match.

`setItems(items)` swaps the list later and keeps what's selected, also while it's open. The items need a `value` for that. The callback doesn't run.

It sends a `change` event with the item in `detail`. The "No results" text is in `SearchableDropdown.strings`, from `tirian`.

## Easy selector

The list inside it, for making your own:

```js
import { EasySelector } from "tirian/ui";

const selector = new EasySelector(list, input, (item) => Pick(item));
selector.Set(users, "Name");
```

Arrow keys and Enter work from the input, and typing filters the list. Names are shown as text. For anything else pass a function that returns an element as the fourth argument, `(item, key) => element`.

With `{ searchType: "none" }` as the fifth it doesn't filter, for when the results come from the server. Call `Set()` with the new ones.
