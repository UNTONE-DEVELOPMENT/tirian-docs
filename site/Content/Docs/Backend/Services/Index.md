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

| Page | What's in it |
| --- | --- |
| [What a service gets](Tools.md) | The config, database, S3, logging and Discord. |
| [Messages from PHP](Messages.md) | Telling a service things from a request, or asking it something. |
| [Running services](Running.md) | Installing packages, dev, systemd and deploys. |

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

Then run [`./harmony install`](Running.md#packages), and `./harmony dev` starts it along with the site.

## Ticks

Ticks never overlap: a slow `Tick()` pushes the next one back. A `Tick()` that throws is logged and the next one runs as normal. A `Start()` that throws stops the service, and systemd starts it again.

## Checking itself

`Check()` is optional and runs every few seconds. Use it for problems nobody can see from the outside, like a bot that lost its connection. The [admin](../Plugins/Admin.md) shows what it returns, and the [HealthCheck plugin](../Plugins/HealthCheck.md) posts it in Discord. A `Tick()` that takes longer than `stuckAfter` (10 minutes) counts as a problem too.
