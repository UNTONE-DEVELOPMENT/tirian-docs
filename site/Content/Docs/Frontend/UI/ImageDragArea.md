---
title: Image drag area and cropping
order: 8
---

Drop, click or paste to pick files, with previews and size limits. Import it in the scripts of the pages that use it:

```js
import "tirian/elements/image-drag-area.js";

const area = document.getElementById("photos");
area.addEventListener("change", () => {
    Upload(area.files);
});
```

```html
<image-drag-area id="photos" max="5" max-size="20" allow-paste></image-drag-area>
```

<div demo="ImageDragArea" stacked></div>

| Attribute | What it does |
| --- | --- |
| `allowed-content` | `image`, `video`, `audio` or an extension like `.zip`, separated by commas. `image` by default. |
| `max` | How many files of each type, 1 by default. `max-images`, `max-videos` and `max-audios` for one type. |
| `max-size` | The limit per file in MB, there's none without it. `max-size-images`, `max-size-videos` and `max-size-audios` for one type. |
| `max-size-gifs` | The limit for gifs in MB, for servers that treat them as video. Without it they use the image limit. They're still images for everything else. |
| `add-more` | New files are added to the ones already there instead of replacing them. |
| `allow-paste` | Pasting an image anywhere on the page adds it. |
| `drag-when-set` | Clicking it picks another file when there already is one. There's no remove button then. |
| `preview="false"` | Doesn't show the files. |
| `show-info` | Shows each file's name, size and dimensions. |
| `prefill` | The url of an image to start with. It's in `files` as that url. |
| `crop` | Opens the [crop popup](#cropping-images) for every image. `cropAspectRatio="3:1"` and `cropMode="circle"` set its ratio and shape. |
| `generate_ui="false"` | Leaves out the icon and texts, for putting your own html inside. An element with the class `center` is hidden while there's a preview. |

`files` has the picked files, and `resetFiles()` clears them. `change` runs after either. These limits are only for the visitor, check uploads on the server too. [`Media::Upload`](../../Backend/Plugins/Media.md#uploading) only takes images.

Change the texts with `SetStrings`, the names are in `ImageDragArea.strings`:

```js
import { ImageDragArea } from "tirian/elements/image-drag-area.js";

ImageDragArea.SetStrings({ click: "or click to choose one" });
```

## Cropping images

```js
import { CropImage } from "tirian/ui";

const cropped = await CropImage(file, { ratio: 3 / 1 });
if (cropped === null) {
    return;
}
```

<div demo="CropImage"></div>

Opens a popup to crop an image `File`. It gives the cropped file with the same name and type, the original for "Don't crop", and `null` when cancelled. It throws when the browser can't open the image.

| Option | Default | What it does |
| --- | --- | --- |
| `ratio` | any | Width divided by height. |
| `shape` | `rectangle` | `circle` shows a round outline, the file itself is still square. |
| `title` | `"Crop image"` | The popup's title. |

Gifs are given back as they are, cropping would lose the animation. Types the browser can't write become a png. The popup is only downloaded once something gets cropped. Its texts are in `CropStrings`.
