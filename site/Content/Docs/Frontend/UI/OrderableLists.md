---
title: Orderable lists
order: 6
---

`OrderableData` is a list you can reorder by dragging. Extend it and return an element for each item:

```js
import { D2 } from "tirian";
import { OrderableData } from "tirian/ui";

class TrackList extends OrderableData {
    render(track) {
        let handle;
        const el = D2.Div("track", () => {
            handle = D2.Div("track-handle");
            D2.Text("p", track.Name);
        });
        el._dragHandle = handle;
        return el;
    }

    change() {
        Save(this.items);
    }
}

const tracks = new TrackList();
tracks.items = album.Tracks;
tracks.renderList();
document.body.appendChild(tracks.list);
```

<div demo="OrderableList"></div>

| Member | What it does |
| --- | --- |
| `render(item)` | Returns the item's element. `el._dragHandle` is the part you grab, leave it out and the item can't be dragged. |
| `change()` | Runs after a drag, and after every function below. |
| `add(item)`, `remove(id)`, `update(id, data)` | Changes the items. `add` makes up an id when there isn't one. |
| `move(id, direction)` | Swaps with a neighbour, `-1` is up and `1` is down. |
| `renderList()` | Draws the list again, call it after setting `items` yourself. |
| `idField` | The field an item's id is in, `"ID"` by default. |

Every item's `Order` is kept up to date with its place in the list.

## Styling items

> [!WARNING]
> Give the item its own class and style it at the top level, not nested in the list or the page around it. While it's dragged, a copy of it is moved to the `<body>`, so nested styles stop working on it.

```css
/* works */
.track {
    display: flex;
}

/* breaks while dragging */
.album .track {
    display: flex;
}
```

Things inside the item can be nested in its class as usual. With the [page router](../../Backend/Plugins/PageRouter.md#css), these styles can't be in `Css/Views/` either, unless they're in `@global`.

While dragging, the moving copy has the class `dragged-clone` and the gap it leaves has `drag-placeholder`.
