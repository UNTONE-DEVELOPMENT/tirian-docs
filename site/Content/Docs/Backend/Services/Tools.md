---
title: What a service gets
order: 1
description: Config, the database, S3, logging and Discord.
---

These are on `this` in every [service](Index.md):

| Member | What it is |
| --- | --- |
| `this.config` | Every config value, already resolved by PHP: framework, plugin and [app config](../../Guide/Configuration.md#app-config) keys. Services never read `.env` themselves. |
| `this.Db()` | A [Bun.SQL](https://bun.com/docs/runtime/sql) MySQL connection to the site's database, made on first use. Queries are tagged templates, values are always parameters. |
| `this.S3()` | A [Bun.S3Client](https://bun.com/docs/runtime/s3) for the site's bucket, or `this.S3("name")` for [another one](../Plugins/S3.md#more-than-one-bucket). Needs the [S3 plugin](../Plugins/S3.md). |
| `this.SiteUrl()` | The `URL` config key without a slash at the end. |
| `this.WithLock(name, seconds, callback)` | Runs `callback` while holding a [MySQL named lock](#database). |
| `this.StoragePath(path)` | A path inside the site's `storage/`. |
| `this.Skip(what, keys)` | `true` when any of the config keys is empty, and logs it once. For things that can drop out in dev, see [Missing keys in dev](../../Guide/Configuration.md#missing-keys-in-dev). |
| `this.Log(text)`, `this.Error(text)` | Prints with the service's name, in the same colour a task of that name gets. |
| `this.name`, `this.root` | The service's name and the site's root folder. |
| `this.site`, `this.plugins`, `this.services`, `this.fastTasks` | The site's name, and the names of its enabled plugins, its services and its [fast tasks](../../Guide/Harmony/Tasks.md#more-than-once-a-minute). |

## Database

```js
const rows = await this.Db()`SELECT * FROM Notes WHERE User_ID = ${userId}`;
```

`WithLock` runs a callback while holding a MySQL named lock, the same one `GET_LOCK` takes from PHP. It waits up to `seconds` for it and returns `false` without running the callback if someone else still has it:

```js
const exported = await this.WithLock("export", 0, async (connection) => {
    await connection`UPDATE Notes SET Exported = 1`;
});
```

The lock belongs to one connection, which the callback gets. For anything else that has to stay on one connection, reserve one with `this.Db().reserve()` and `release()` it when you're done.

## S3

```js
await this.S3().write("exports/notes.json", JSON.stringify(rows));
```

## Discord

To post in Discord, use `Discord` with a webhook url. It sends slowly enough to stay under Discord's limits:

```js
import { Discord, Service } from "tirian-services";

const discord = new Discord(this.config.MY_WEBHOOK);
await discord.Wait();
await discord.Send({ title: "Export done", description: "All 200 of them", color: 0x46a758 });
```

`Send` takes an embed and returns the message's id, which `Edit(id, embed)` takes to change it. It's `null` when it's worth trying again later.
