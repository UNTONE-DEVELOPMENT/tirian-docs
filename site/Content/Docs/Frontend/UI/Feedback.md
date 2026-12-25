---
title: Bug and feedback reporter
order: 10
---

A visitor picks a part of the page, then fills in a bug report or feedback about it. The forms, the browser info and the sending are in `tirian/ui`. The endpoints and their tables are the site's.

Mark the parts that can be picked with a `bug` attribute:

```html
<div bug="notes/list">...</div>
<div bug="navbar" bug-name="Navbar">...</div>
```

The visitor sees `bug-name`, or without one the value made readable: `notes/list` is "Notes / List".

```js
import { PickSection, ReportBug } from "tirian/ui";

async function Report() {
    const picked = await PickSection();
    if (picked === null) {
        return;
    }
    ReportBug({
        endpoint: "/api/feedback/bug",
        section: picked.section,
        name: picked.name,
    });
}
```

<div demo="Feedback"></div>

This one answers like a real endpoint, but doesn't save anything.

`PickSection` gives `null` when cancelled, and `{ section: "none", name: "None" }` when nothing was picked. `GiveFeedback` takes the same options as `ReportBug` and opens the feedback form.

A button that's about one part of the page doesn't need the picker, call `ReportBug` with that part's `section` and `name`.

| Option | What it does |
| --- | --- |
| `endpoint` | Where it's posted. |
| `section`, `name` | The part it's about, as a key and as text. |
| `texts` | Your own texts, see below. |
| `screenshot` | An async function that gives an image as a `Blob`, or `null`. The form then shows it, and asks whether to send it. |
| `allowClickOff` | `false` keeps the form open when the backdrop is clicked or Escape is pressed. |

## What gets sent

| Bug report | Feedback |
| --- | --- |
| `problem`, `reproduce`, `expected` | `feedback`, `rating` (0 to 5, in halves) |
| `priority`: `low`, `medium`, `high` or `critical` | `priority` |
| `type` (the section), `readableType` (the name) | `type`, `readableType` |
| `timestamp` | `timestamp` |
| `userAgent`, `url`, `referrer`, `viewport`, `screen`, `devicePixelRatio`, `colorDepth`, `language`, `timezone`, `memory`, `cores`, `online` | |
| `screenshot`, a file, when there is one | `screenshot` |

A bug report needs a `problem`, and feedback needs text or a rating. The forms ask for them, but check it in the endpoint too.

It has to answer with `success: true`, anything else counts as not sent. Without a screenshot it's sent as JSON, with one as a form.

## Texts

The names are in `FeedbackStrings`. Pass the ones to change, for `PickSection` too. `bugTitle`, `feedbackTitle` and `experience` are functions that get the name:

```js
ReportBug({
    endpoint: "/api/feedback/bug",
    section: "notes/list",
    name: "Notes",
    texts: {
        bugTitle: (name) => t`Report a bug with ${name}`,
        submit: t`Submit`,
    },
});
```

Make the texts when the button is clicked, not when the script loads, so the translations are there.

## Looks

The default CSS is in `@layer tirian`, so a site's own rules win. The forms use `basic-modal bug-report-modal`, `input-with-text`, `priority-selector` and `button-row`, the picker starts with `bug-report-overlay` and the stars are `tirian-stars`. The priority icons are [Lucide](../Icons.md), so `tirian/icons/lucide.css` has to be imported.
