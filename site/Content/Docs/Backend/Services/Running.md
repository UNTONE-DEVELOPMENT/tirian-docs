---
title: Running services
order: 3
description: Packages, dev, systemd and deploys.
---

| Command | What it does |
| --- | --- |
| `./harmony dev` | Starts every service with `bun --watch` next to PHP and Vite, so saving a service restarts it. |
| `./harmony service` | Lists the services. |
| `./harmony service <Name>` | Runs one service in the foreground. |
| `./harmony service all` | Runs cron and every service, and restarts the ones that stop. |
| `./harmony services:units` | Prints the systemd unit that runs `service all`. |

## On a server

A site has one systemd unit, which runs `./harmony service all`. That keeps every service and [cron](../../Guide/Harmony/Tasks.md#scheduling) running. Each one is still its own process, so one crashing or busy service can't take the others down:

```bash
./harmony services:units
# copy the unit into /etc/systemd/system, then
systemctl daemon-reload
systemctl enable --now my-site-services.service
```

A service that stops is started again after 3 seconds, and new services are picked up by the next deploy, so the unit only has to be set up once. The [admin](../Plugins/Admin.md) shows whether each one is alive and can restart it.

## Packages

A site is one Bun workspace. `./harmony install` writes the root `package.json` with every workspace in it (the frontend, each service, and the framework's own JS packages), then runs `bun install`. There's one `bun.lock` and one install for everything.

```bash
./harmony install
```

Run it after adding or removing a service, or enabling a plugin that brings one. Commit the root `package.json` and `bun.lock`. `./harmony dev` refuses to start when the workspace list is out of date.

The framework always shows up as `vendor/tirian/framework` in the workspace list, even when it's [linked](../../Guide/GettingStarted.md#working-on-the-framework) to a checkout somewhere else, so `bun.lock` is the same on every machine.

## Deploys

A deploy installs the services' packages on the server (`bun install --frozen-lockfile --production`, nothing is built) and then touches `storage/services.restart`. `service all` checks that file, stops everything when it changes, and systemd starts it again on the new code. A running task gets to finish first. Deploys never need sudo.

So the server needs Bun as soon as a site has a service.
