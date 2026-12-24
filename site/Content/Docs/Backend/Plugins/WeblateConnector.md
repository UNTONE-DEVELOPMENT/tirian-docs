---
title: WeblateConnector
order: 14
---

Everything that talks to Weblate: a page to translate on, linking accounts, translator credits and uploading text from the database. It needs [Translations](Translations.md), which on its own only knows about `.po` files.

```php
$app->Enable(Translations::class, ['languages' => ['de', 'fr']]);
$app->Enable(WeblateConnector::class, [
    'provider' => Weblate::class,
    'project' => 'my-project',
    'name' => 'My Site',
]);
```

Then run `./harmony db:migrate` and restart `./harmony dev`.

## Settings

None are required.

| `.env` key | Default | What it's for |
| --- | --- | --- |
| `WEBLATE_URL` | `https://weblate.untone.uk` | The Weblate. |
| `WEBLATE_PROJECT` | the `project` option | Its project there. |
| `WEBLATE_COMPONENT` | `web` | The component with the site's strings. |
| `WEBLATE_SOLUTIONS_COMPONENT` | `database` | The component for text from the database. |
| `WEBLATE_TOKEN` | | An API token, for the tasks. |
| `WEBLATE_PUSH_SOURCES` | `false` | Uploads text from the database. Only turn it on on prod. |

| Option | What it's for |
| --- | --- |
| `provider` | A class extending `WeblateProvider`, see below. |
| `project`, `component`, `database_component` | Defaults for the keys above. |
| `name` | What the site is called on the translate page and on Weblate. |
| `colour` | The colour of the buttons on Weblate, like `#3d63c2`. |
| `texts` | Replaces `show`, `linkTitle` or `linkText`. |
| `source` | Where the code can be read, like `https://github.com/you/site/blob/main/`. |

The provider tells the plugin what only the site knows. Every method is optional.

| Method | Returns |
| --- | --- |
| `Names($ids)` | user id => name, for the credits. |
| `Avatar($id)` | A picture url, or `null`. |
| `Examples($pattern)` | Values for a route like `/items/{item}`, so the translate page has a page to open. |

## The translate page

`/tirian/translate` shows Weblate and the site side by side. Clicking a string on the site opens it on Weblate, and a button on Weblate finds the string on the site. Anyone can open it.

The plugin only knows a string's Weblate id after `Tirian.UpdateWeblateUnits` has run. It runs hourly and needs the token.

## The bridge

Weblate has to load a script, `/tirian/weblate-bridge.js`, which every site with the plugin serves. Load one copy for all sites, with nginx in front of Weblate:

```nginx
sub_filter '</head>' '<script src="https://one.example/tirian/weblate-bridge.js" data-sites="https://one.example https://two.example"></script></head>';
```

`data-sites` is every site it works with. It does nothing for the others, because linking gives a site the user's Weblate API token. Weblate's Content Security Policy needs:

| Directive | Add |
| --- | --- |
| `script-src` | where the script is loaded from |
| `connect-src` | every site |
| `frame-ancestors` | every site |
| `img-src` | where the sites' avatars are |

A site can serve the script without the plugin:

```php
Routing::AddRoute("GET", WeblateConnector::BRIDGE_PATH, [WeblateConnector::class, "ServeBridge"]);
```

## Linking accounts

Linked users are credited for what they translate. It needs a [session](Session.md), and the `translations.link` permission, which everyone has by default. Add the setting to a settings popup:

```js
import { WeblateLink } from "tirian/weblate";

new WeblateLink(document.getElementById("settings"));
```

`WeblateLink.strings` holds its texts, set them to translate them.

## Credits

`Translators::Grouped()` lists linked users by language, most strings first. Someone shows up for a language after 100 strings, set `Translators::$minimumStrings` to change that. `Tirian.SyncTranslators` fills it in daily, and needs the token.

## Text from the database

Give it a component of its own, in the same repository as the `.po` files, and upload the English from a [task](../../Guide/Harmony/Tasks.md):

```php
Sources::Push(WeblateConnector::DatabaseComponent(), "items", [Items::class, "Strings"]);
```

`Strings()` returns a list of `[context, comment, text]`. The second argument is the folder next to the `.po` files, so `Translations::Lookup("items", $text, $context)` reads the translations. It only uploads with `WEBLATE_PUSH_SOURCES` on, and only when something changed.
