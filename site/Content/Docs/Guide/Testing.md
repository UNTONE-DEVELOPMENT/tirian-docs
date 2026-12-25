---
title: Testing
order: 4
description: Use the whole site in a real browser and see what broke.
---

`./harmony test` opens the site in Chromium and does what a person would: log in, change the bio, upload a picture, reload, check it's still there. It finds the things that broke while you were working on something else.

```
site/Tests/
  package.json       made by harmony test, commit it
  Tasks/             one thing a person can do
  Flows/             the order they happen in
  Files/             pictures and anything else to upload
```

Make `site/Tests/Flows/Full.js` to start. A site without `site/Tests` never installs any of this.

```bash
./harmony test                # the flow called Full
./harmony test Settings       # any flow or task by name
./harmony test Settings --show  # watch it happen
```

It only runs with `DEV=true`. You need Chromium or Chrome installed, nothing is downloaded.

## Tasks

```js
// site/Tests/Tasks/ProfileSetBio.js
import { TestTask } from "tirian-testing";
import { AccountLogin } from "./AccountLogin.js";

export class ProfileSetBio extends TestTask {
    requires = [AccountLogin];

    async Run() {
        await this.Go("/profiles/me");
        await this.Click("Edit bio");
        await this.Type("[bio-input]", "test bio");
        await this.Click("Save");

        await this.Reload();
        await this.Sees("test bio");
    }
}
```

The class is named after its file. Reload before checking, plenty of broken things look fine until then.

| Method | What it does |
| --- | --- |
| `Go(path)` | Opens a page. Fails when it answers 400 or higher. |
| `Reload()` | Reloads, after waiting for requests that are still going. |
| `Click(target)` | Clicks something. |
| `Type(target, text)` | Replaces what's in a field. |
| `Select(target, option)` | Picks an option of a `<select>`. |
| `Upload(target, file)` | Uploads a file from `site/Tests/Files`. The target is a file input, or whatever opens the file picker. |
| `Sees(target)`, `DoesntSee(target)` | Waits until it's there, or gone. |
| `HasValue(target, value)` | What's in a field, `true` or `false` for a checkbox. |
| `ImageLoaded(selector)` | The picture itself loaded, not just the `<img>`. |
| `File(name)` | The full path of something in `site/Tests/Files`. |
| `Harmony(...params)` | Runs a harmony command on the same database, like `this.Harmony("roles:give", this.user, "SuperAdmin")`. |
| `this.page` | [Playwright's page](https://playwright.dev/docs/api/class-page), for anything else. |

All of them wait up to 10 seconds, set `timeout` on the class for something slower. If a page saves a moment after typing, wait for something it shows with `Sees()` before reloading.

### Targets

A target is the text on the page. For fields it's the label or placeholder. `Sees` and `DoesntSee` match part of a text, the others need all of it.

A target that starts with `[` is a selector, for things without text like icon buttons: `this.Click("[close-menu]")`. When more than one thing fits, the task fails instead of guessing which "Delete" you meant.

## Flows

```js
// site/Tests/Flows/Full.js
import { TestFlow } from "tirian-testing";
import { AccountLogin } from "../Tasks/AccountLogin.js";
import { ProfileSetBio } from "../Tasks/ProfileSetBio.js";
import { Settings } from "./Settings.js";

export class Full extends TestFlow {
    async Run() {
        await this.Do(AccountLogin);
        await this.Do(ProfileSetBio);
        await this.Do(Settings);
    }
}
```

`Do()` takes tasks and other flows. A task that fails doesn't stop the flow.

## What has to happen first

`requires` lists what has to have passed. Anything that hasn't run yet is run on the spot, with its own `requires`, so every task works by itself. If one of them fails, it's not tried again and everything that needs it is skipped.

`undoes` is for the other way around. After this, the next task that needs `AccountLogin` logs in again:

```js
export class AccountLogout extends TestTask {
    requires = [AccountLogin];
    undoes = [AccountLogin];
}
```

What `Run()` returns is kept for other tasks:

```js
export class PostEdit extends TestTask {
    requires = [PostCreate];

    async Run() {
        const post = this.Result(PostCreate);
        await this.Go("/post/" + post.id);
    }
}
```

## Users

`TEST_USERS` has the ids of the accounts to test with. `this.user` is the id of whoever is doing the task.

> [!CAUTION]
> Everything these users have is deleted before each run, with [`ScrubUser`](../Backend/Database/DataControllers.md#scrubbing-a-user), so they're like someone who's never been there. That includes their sessions and roles.

For things that take two people, do a task as somebody else. Everyone has their own browser window and login:

```js
await this.Do(UserFollow, { as: 2 });
```

`this.User(1)` is the first user's id, and `this.Result(PostCreate, { as: 1 })` is what they made.

## Settings

All of these go in `.env` and can be left out.

| Key | What it's for |
| --- | --- |
| `TEST_USERS` | User ids, the first is the main one. |
| `TEST_URL` | Test a site that's already running somewhere. Empty uses the one here. |
| `TEST_DB_NAME` | Another database on the same server. It has to exist, migrations are run on it. Empty uses `DB_NAME`. |
| `TEST_BROWSER` | The path to a Chromium. Empty finds the installed one. |
| `TEST_EMPTY` | More keys to empty while testing, like a bot's token: `BOT_TOKEN, OTHER_KEY`. |
| `TEST_BEFORE_TAG` | `true` makes `./harmony tag` run the tests first, and not tag when something's wrong. |

If `harmony dev` is running, the tests use it. Otherwise they start it and stop it again after. In that case `MAIL_HOST` and every key with `WEBHOOK` in its name are empty, so nothing gets sent.

> [!WARNING]
> A `harmony dev` that was already running still sends mail and webhooks.

With a `TEST_URL` that isn't this site's `URL`, no users are scrubbed and `Harmony()` doesn't work, since that site has its own database.

## Results

Every failure says what it was stuck on, and there's a screenshot of it in `storage/tests`. When the tests started the site themselves, its output is in `storage/tests/dev.log`.

Js errors, 500s and missing files are listed too, even when the task passed. They also make the command fail.

After `./harmony test` without a name, it lists every route nothing asked for. That's what still needs a task.
