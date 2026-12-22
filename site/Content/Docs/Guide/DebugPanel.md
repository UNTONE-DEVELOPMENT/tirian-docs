---
title: Debug panel
order: 3
---

With `DEV=true`, every page carries the server's timings: the request, routing, each route key, the view, layouts, plugins and every query with its SQL. `StartTirian()` shows them as a button in the corner with the total time. Click it for a timeline of each step, and hover a row for the details. Config warnings are listed there too, and turn the button yellow.

Only html pages get it, so a view that sends its own `Content-Type` (xml, json) comes out untouched. Outside dev nothing is sent and the panel doesn't show up. Api responses carry the same timings in a `timings` field in dev.

Add your own steps from PHP:

```php
use Tirian\Debug\Timings;

$timing = new Timings("render chart");
RenderChart();
$timing->Finish();
```
