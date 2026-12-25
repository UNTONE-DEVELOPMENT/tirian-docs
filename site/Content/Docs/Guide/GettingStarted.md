---
title: Getting started
order: 1
description: Make a site and run it.
---

You need PHP 8.2 or newer, composer and [Bun](https://bun.com/docs/installation).

## Make a site

From a checkout of the framework:

```bash
./tirian-framework/harmony new ./my-site
cd my-site
./harmony dev
```

`new` makes the folder, fills it with the scaffold, then runs `composer install` and `./harmony install`, which installs the frontend's packages (and any [services](../Backend/Services/Index.md)') with Bun. The site's `composer.json` always requires a released version of `tirian/framework` from GitHub. A site made from a framework checkout then gets [linked](#working-on-the-framework) to that checkout, so edits to the framework show up in the site straight away.

If the framework is installed through composer instead, `vendor/bin/harmony new <folder>` does the same thing without linking.

| Option | What it does |
| --- | --- |
| `--react` | Adds React, ReactDOM and the Vite React plugin, and sets `frontend.react` in `tirian.json`. |
| `--svelte` | Adds Svelte and the Vite Svelte plugin, and sets `frontend.svelte` in `tirian.json`. |
| `--framework <path>` | Links the new site to a different framework checkout. |
| `--no-install` | Skips `composer install` and `./harmony install`. |

To scaffold into a folder that already exists, run `harmony init` inside it. It takes the same options and never overwrites a file that's already there.

## What you get

```
tirian.json              project settings, needs at least {"name": "..."}
.env                     secrets and per machine values, made with DEV=true
.env.example             the keys a site expects, committed
harmony                  the command line entry
public/index.php         the web entry, and the only web root
boot.php                 shared setup for web and cli
app/                     your own code, App\ namespace, Tirian never reads it
site/                    everything Tirian reads, Site\ namespace
  Routes/
    Views/               pages, Index.php is the home page
    Api/                 routes under /api
    Layouts/             Base.php is the html shell
    Partials/            pieces of pages used in more than one place
  DataControllers/       the queries for each table
  RouteExtensions/       your own route block keys
  Content/               folders of markdown pages
  Database/
    Migrations/          phinx migrations
    Seeds/               phinx seeds
    Views/               database views
  Tasks/                 background and one off tasks
  Commands/              harmony commands
  Services/              long running bun processes, see Services
  Translations/          .po files, see Translations
  Tests/                 browser tests, see Testing
  AppConfig.php          the site's own config keys
frontend/                vite and the tirian package
package.json             the bun workspace list, written by harmony install
bun.lock                 one lockfile for the frontend and every service
.github/workflows/       a deploy workflow
```

`Services/`, `Translations/`, `Tests/` and `AppConfig.php` aren't made for you, add them when you need them.

The rule is simple: if it's in `site/`, Tirian picks it up by where it sits. If it's in `app/`, it's yours, and nothing happens to it unless your code uses it. Files and folders inside both are PascalCase.

`tirian.json` is how Tirian finds the root of a project: it walks up from the running script until it finds one, and fails loudly if there isn't one.

## Run it

```bash
./harmony dev
```

This starts PHP's built in server on `http://127.0.0.1:8900` and a Vite watch build, and reloads the browser when something changes. Pass a port to use another one (`./harmony dev 9000`), or set it per project with `dev.port` in `tirian.json`.

Dev builds the same files production uses, so what you see locally is what gets deployed. Every build's time or error is printed, and if the first one fails, `dev` keeps watching. Adding a new page script under `frontend/src/JS/Views/` restarts Vite on its own.

## Working on the framework

While you're changing the framework itself, link a site to your local checkout:

```bash
./harmony framework:link                       # ../tirian-framework
./harmony framework:link ~/code/tirian-framework
./harmony framework:unlink
```

`framework:link` swaps `vendor/tirian/framework` for a symlink to the checkout. `composer.json` and `composer.lock` don't change, so deploys still install the released version. `framework:unlink` removes the link and runs `composer install` to put the locked version back. Both finish with a `bun install --no-save`, since the checkout and the installed version each have their own `node_modules`.

To move a site onto a new framework release, push the framework's tag, then run `./harmony framework:update` in the site. It finds the newest tag, points `composer.json` and `composer.lock` at it, runs `./harmony install` against the released version so `bun.lock` matches it, and keeps the link if there is one, installing the checkout's packages without touching `bun.lock`. Commit `composer.json`, `composer.lock`, `package.json` and `bun.lock`, then deploy as usual.

All three run before `boot.php` enables any plugins, so they work when it uses one the installed framework doesn't have yet.

While linked, `./harmony` and `./harmony dev` say which checkout they're using. If the checkout needs a composer package the site doesn't have yet, `framework:link` tells you which.

## Next

- [Configuration](Configuration.md) for `.env`, `tirian.json` and app config.
- [Routing](../Backend/Routing/Index.md) for how files turn into pages.
- [Plugins](../Backend/Plugins/Index.md) to add sessions and login.
