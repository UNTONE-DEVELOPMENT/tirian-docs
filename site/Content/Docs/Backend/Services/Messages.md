---
title: Messages from PHP
order: 2
---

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
