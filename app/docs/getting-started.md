---
title: Getting started
order: 1
description: Make a site and run it.
---

You need PHP 8.1 or newer, composer and npm.

## Make a site

From a checkout of the framework:

```bash
./tirian-framework/harmony new ./my-site
cd my-site
./harmony dev
```

`new` makes the folder, fills it with the scaffold, then runs `composer install` and `npm install` in `frontend/`. A site made this way points at your framework checkout through a composer path repository, so edits to the framework show up in the site straight away.

If the framework is installed through composer instead, `vendor/bin/harmony new <folder>` does the same thing and requires `tirian/framework` from packagist.

| Option | What it does |
| --- | --- |
| `--react` | Adds React, ReactDOM and the Vite React plugin, and sets `frontend.react` in `tirian.json`. |
| `--framework <path>` | Points the new site at a different framework checkout. |
| `--no-install` | Skips `composer install` and `npm install`. |

To scaffold into a folder that already exists, run `harmony init` inside it. It takes the same options and never overwrites a file that's already there.

## What you get

```
tirian.json              project settings, needs at least {"name": "..."}
.env                     secrets and per machine values, made with DEV=true
.env.example             the keys a site expects, committed
harmony                  the command line entry
public/index.php         the web entry, and the only web root
app/boot.php             shared setup for web and cli
app/views/index.php      the home page
app/layouts/base.php     the html shell
database/migrations/     phinx migrations
database/seeds/          phinx seeds
src/                     your classes, App\ namespace
frontend/                vite and the tirian npm package
.github/workflows/       a deploy workflow
```

`tirian.json` is how Tirian finds the root of a project: it walks up from the running script until it finds one, and fails loudly if there isn't one.

## Run it

```bash
./harmony dev
```

This starts PHP's built in server on `http://127.0.0.1:8900` and a Vite watch build, and reloads the browser when something changes. Pass a port to use another one (`./harmony dev 9000`), or set it per project with `dev.port` in `tirian.json`.

Dev builds the same files production uses, so what you see locally is what gets deployed. Adding a new page script under `frontend/src/js/views/` restarts Vite on its own.

## Next

- [Configuration](/configuration) for `.env`, `tirian.json` and app config.
- [Routing](/routing) for how files turn into pages.
- [Plugins](/plugins) to add sessions and login.
