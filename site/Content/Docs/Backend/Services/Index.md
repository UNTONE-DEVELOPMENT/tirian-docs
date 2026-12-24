---
title: Services
order: 35
description: Long running Bun processes next to the PHP site.
---

Some work doesn't fit a request or a cron task: resizing images as they come in, a websocket server, a Discord bot. Those are services. A service is a JavaScript class that runs in its own [Bun](https://bun.com) process, with the same config and database as the PHP side.

```
site/Services/
  Websocket/
    package.json       the service's own packages
    index.js           default exports the service class
```

Every folder in `site/Services/` with an `index.js` is a service, named after the folder. Plugins add their own the same way: the [Media plugin](../Plugins/Media.md) brings `MediaProcessor`.

## Writing one

```js
// site/Services/Cleanup/index.js
import { Service } from "tirian-services";

export default class Cleanup extends Service {
    // ms between Tick() calls, leave it out for services that only use Start()
    interval = 60000;

    async Start() {
        this.Log("Ready");
    }

    async Tick() {
        const old = await this.Db()`SELECT ID FROM Notes WHERE Date < NOW() - INTERVAL 1 YEAR`;
        for (const note of old) {
            await this.Db()`DELETE FROM Notes WHERE ID = ${note.ID}`;
        }
    }

    async Stop() {
    }

    // what's wrong as text, null when all is well
    async Check() {
        return null;
    }
}
```

```json
// site/Services/Cleanup/package.json
{
    "name": "cleanup",
    "private": true,
    "type": "module",
    "dependencies": {
        "tirian-services": "workspace:*"
    }
}
```

Every service needs a `package.json`, even with nothing in it but `tirian-services`. Add packages to it like any other: `cd site/Services/Cleanup && bun add discord.js`.

Ticks never overlap: a slow `Tick()` pushes the next one back. A `Tick()` that throws is logged and the next one runs as normal. A `Start()` that throws stops the service, and systemd starts it again.

`Check()` is optional and runs every few seconds. Use it for problems nobody can see from the outside, like a bot that lost its connection. The [admin](../Plugins/Admin.md) shows what it returns, and the [HealthCheck plugin](../Plugins/HealthCheck.md) posts it in Discord. A `Tick()` that takes longer than `stuckAfter` (10 minutes) counts as a problem too.

## What a service gets

| Member | What it is |
| --- | --- |
| `this.config` | Every config value, already resolved by PHP: framework, plugin and [app config](../../Guide/Configuration.md#app-config) keys. Services never read `.env` themselves. |
| `this.Db()` | A [Bun.SQL](https://bun.com/docs/runtime/sql) MySQL connection to the site's database, made on first use. Queries are tagged templates, values are always parameters. |
| `this.S3()` | A [Bun.S3Client](https://bun.com/docs/runtime/s3) for the site's bucket, or `this.S3("name")` for [another one](../Plugins/S3.md#more-than-one-bucket). Needs the [S3 plugin](../Plugins/S3.md). |
| `this.StoragePath(path)` | A path inside the site's `storage/`. |
| `this.Skip(what, keys)` | `true` when any of the config keys is empty, and logs it once. For things that can drop out in dev, see [Missing keys in dev](../../Guide/Configuration.md#missing-keys-in-dev). |
| `this.Log(text)`, `this.Error(text)` | Prints with the service's name, in the same colour a task of that name gets. |
| `this.name`, `this.root` | The service's name and the site's root folder. |
| `this.site`, `this.plugins`, `this.services`, `this.fastTasks` | The site's name, and the names of its enabled plugins, its services and its [fast tasks](../../Guide/Harmony/Tasks.md#more-than-once-a-minute). |

```js
const rows = await this.Db()`SELECT * FROM Notes WHERE User_ID = ${userId}`;
await this.S3().write("exports/notes.json", JSON.stringify(rows));
```

For a MySQL named lock, or anything else that has to stay on one connection, reserve one:

```js
const connection = await this.Db().reserve();
try {
    await connection`SELECT GET_LOCK(${"export"}, 0)`;
} finally {
    connection.release();
}
```

To post in Discord, use `Discord` with a webhook url. It sends slowly enough to stay under Discord's limits:

```js
import { Discord, Service } from "tirian-services";

const discord = new Discord(this.config.MY_WEBHOOK);
await discord.Wait();
await discord.Send({ title: "Export done", description: "All 200 of them", color: 0x46a758 });
```

`Send` takes an embed and returns the message's id, which `Edit(id, embed)` takes to change it. It's `null` when it's worth trying again later.

## Messages from PHP

Every service has its own unix socket, `storage/services/<Name>.sock`, so PHP can tell it things. There's no port and nothing to set up. Say what the service listens for in `Start()`:

```js
import { Messages, Service } from "tirian-services";

export default class Bot extends Service {
    async Start() {
        Messages.On("comment", async (comment) => {
            await this.PostComment(comment);
        });

        Messages.On("online", () => {
            return this.client.isReady();
        });
    }
}
```

```php
use Tirian\Services;

// doesn't wait until the service is done with it
Services::Send("Bot", "comment", $comment);

// waits for what the handler returns
$online = Services::Ask("Bot", "online");
```

| Method | What it returns |
| --- | --- |
| `Services::Send($service, $message, $data = [])` | `false` when it couldn't be delivered. |
| `Services::Ask($service, $message, $data = [], $timeout = 10)` | What the handler returned, `null` when it couldn't be delivered, failed, or took longer than `$timeout` seconds. |

The data is sent as JSON. A message can only have one handler.

A service that's down never breaks the page: it's logged and reported to the [ErrorCollector](../Plugins/ErrorCollector.md), and the message is lost. For work that can't be lost, put it in a table and let the service read that in `Tick()`. When a service stops, it first finishes the messages it already has, for up to 5 seconds.

Only this server can reach the socket. Browsers can't, so a websocket server still needs a port or a proxy in front of it.

## Packages

A site is one Bun workspace. `./harmony install` writes the root `package.json` with every workspace in it (the frontend, each service, and the framework's own JS packages), then runs `bun install`. There's one `bun.lock` and one install for everything.

```bash
./harmony install
```

Run it after adding or removing a service, or enabling a plugin that brings one. Commit the root `package.json` and `bun.lock`. `./harmony dev` refuses to start when the workspace list is out of date.

The framework always shows up as `vendor/tirian/framework` in the workspace list, even when it's [linked](../../Guide/GettingStarted.md#working-on-the-framework) to a checkout somewhere else, so `bun.lock` is the same on every machine.

## Running them

| Command | What it does |
| --- | --- |
| `./harmony dev` | Starts every service with `bun --watch` next to PHP and Vite, so saving a service restarts it. |
| `./harmony service` | Lists the services. |
| `./harmony service <Name>` | Runs one service in the foreground. |
| `./harmony services:units` | Prints a systemd unit for every service. |

On a server each service is its own systemd unit, so one crashing or busy service can't take the others down:

```bash
./harmony services:units
# copy each unit into /etc/systemd/system, then
systemctl daemon-reload
systemctl enable --now my-site-mediaprocessor.service
```

The units use `Restart=always`. The [admin](../Plugins/Admin.md) shows whether each one is alive and can restart it.

## Deploys

A deploy installs the services' packages on the server (`bun install --frozen-lockfile --production`, nothing is built) and then touches `storage/services.restart`. Every service checks that file every few seconds, stops cleanly when it changes, and systemd starts it again on the new code. Deploys never need sudo.

So the server needs Bun as soon as a site has a service.
