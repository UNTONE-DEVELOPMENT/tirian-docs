---
title: Translations
order: 13
---

The Translations plugin puts the site in more than one language. You write English in the code, translators fill in `.po` files (with [Weblate](https://weblate.org) or anything else that writes them), and PHP and JS both read those.

```php
$app->Enable(Translations::class, [
    'languages' => ['de', 'fr', 'pt_BR'],
]);
```

```php
<h1><?= tr("Your notes") ?></h1>
<p><?= tr("{count, plural, one {# note} other {# notes}}", ["count" => $count]) ?></p>
```

```js
import { t } from "@lingui/core/macro";

D2.Text("h1", t`Your notes`);
```

## Setting up

It needs PHP's `intl` extension, and [Lingui](https://lingui.dev) in the frontend:

```bash
cd frontend
bun add @lingui/core @lingui/message-utils
bun add -d @lingui/vite-plugin @lingui/cli
```

Then restart `./harmony dev`. The layout needs `View::EmbedTags()` in its `<head>`, that's how JS gets the language.

## Languages

English is always there. The plugin knows the names and flags of the others, so a site only picks codes. The code is also the name of the `.po` file.

```php
'languages' => [
    'de',
    'pl' => ['experimental' => true],
    'ar' => ['experimental' => true, 'hidden' => true],
],
```

| Setting | What it does |
| --- | --- |
| `experimental` | Has to be picked by hand, it's never chosen from the browser's languages. |
| `hidden` | Should be left out of the picker, and is never chosen either. It still works for someone who already has it. |

It knows about 270 languages, regional ones like `fr_CA` included, with the same codes as Weblate. The list is in `Languages.php` in the plugin, add missing ones there. Constructed languages and a few others without a country have the flag `xx`. In dev there's also a language called Debug, which swaps every word and puts the string's id in front. Anything still in English isn't translatable yet.

A visitor gets the language in their `lang` cookie, then the best match for their browser, then English.

### A picker

```js
import { CurrentLanguage, Languages, SetLanguage } from "tirian/translations";

for (const language of Languages()) {
    if (language.Hidden && language !== CurrentLanguage()) {
        continue;
    }
    D2.Button(language.Name, "", () => SetLanguage(language.Code));
}
```

`SetLanguage()` saves the cookie and reloads the page. Each language has a `Code`, `Name`, `EnglishName`, `Flag`, `FlagUrl`, `Experimental` and `Hidden`. The flags are your own files, `FlagUrl` is `/assets/flags/4x3/de.svg` unless you change `flags`.

## In PHP

| Function | What it's for |
| --- | --- |
| `tr($message, $values, $context, $tags)` | HTML. The text is already escaped, so don't put it in `e()`. |
| `trText($message, $values, $context)` | Everything else, like titles and JSON. Not escaped. |

Messages are [ICU](https://lingui.dev/guides/message-format), so they can have values, plurals and selects. The message and context have to be plain strings, without variables or `.` in them, or they can't be found.

`context` is for the same word with two meanings:

```php
tr("Open", null, "verb");
```

Links and other markup go in `$tags`, so translators never see the HTML:

```php
tr("Read the <0>rules</0> first", null, null, ["<a href='/rules'>"]);
```

`<0/>` drops the tag in as it is, for icons.

## In JS

Lingui's macros work in `.js` and `.jsx` files, see [their docs](https://lingui.dev/ref/macro). They also work at the top of a file and in class fields, the language is always ready before your code runs.

```js
import { msg, plural, t } from "@lingui/core/macro";

t`Hello ${name}`;
t({ message: "Open", context: "verb" });
plural(count, { one: "# note", other: "# notes" });
```

These are in `tirian/translations`:

| Function | What it does |
| --- | --- |
| `Languages()`, `CurrentLanguage()`, `SetLanguage(code)` | See [above](#a-picker). |
| `translateMessage(message, values)` | Translates a string that was written somewhere else, marked there with `/*i18n*/ "like this"`. |
| `translateWithValues(descriptor, values)` | For a ``msg`...` `` with extra values the English doesn't use, so translators can. |
| `nameEnding(name)` | `vowel`, `consonant` or `other`, for languages where names change with their last letter. |
| `i18n` | Lingui's own object. |

[D2's times](../../Frontend/D2.md#time) follow the language too.

## The files

```
site/Translations/
  messages.pot     every string, in english
  de.po
  fr.po
```

```bash
./harmony translations:extract   # writes messages.pot from app/, site/ and frontend/src
./harmony translations:compile   # turns the po files into storage/translations
```

Fuzzy and empty translations are left out, and show up in English. So does a language that isn't compiled yet.

Give the files a repository of their own if Weblate pushes to it, and add that as a submodule. A deploy fetches it along with the site:

```bash
git submodule add https://github.com/you/your-lang site/Translations
```

The `Tirian.UpdateTranslations` [task](../../Guide/Harmony/Tasks.md) then pulls and compiles it every hour, and on every deploy. If the files are part of the site's repository it only compiles them.

### New strings on every push

With the files in a repository of their own on GitHub, a workflow can send new strings there, so translators can start before a release:

```bash
./harmony translations:workflow   # writes .github/workflows/translations.yml
```

It runs `./harmony translations:push` on every push to `main`. That extracts the strings, and commits `messages.pot` to the translations when something other than its date changed.

It won't replace a `translations.yml` that's already there, delete the old one first to get a new one.

The workflow needs a `LANG_REPO_TOKEN` secret in the site's repository, a token that can write to the translations' repository. The file is yours after that, the name the commits are made with is at the bottom.

## Text from the database

Put those `.po` files in a folder of their own, like `site/Translations/medal-solutions/de.po`. They're compiled with the rest.

```php
$solution = Translations::Lookup("medal-solutions", $medal["Solution"], "medal " . $medal["Medal_ID"]);
if ($solution === null) {
    $solution = $medal["Solution"];
}
```

It's `null` in English and when that exact text isn't translated, so editing it goes back to English until someone translates the new one. [WeblateConnector](WeblateConnector.md#text-from-the-database) can upload the English to Weblate. If you write the `.pot` yourself, run the text through `Translations::Normalise()` first.

## Caching

One url has every language, so pages send `Vary: Cookie, Accept-Language`.

> [!WARNING]
> Cloudflare ignores that, so don't let it cache pages with the [`cache`](../Routing/RouteBlocks.md#built-in-keys) key on a translated site. Visitors would get each other's language.

## Options

| Option | Default | What it's for |
| --- | --- | --- |
| `languages` | `[]` | The languages next to English. |
| `flags` | `/assets/flags/4x3/` | Where the flag svgs are. |
| `folder` | `site/Translations` | Where the `.po` files are. |
| `branch` | `main` | The branch of the translations' repository, for pulling and for `translations:push`. |

## Reference

| Method | What it does |
| --- | --- |
| `Translations::Locale()` | The active language's code, like `pt_BR`. |
| `Translations::SetLocale($code)` | Switches and saves the cookie. |
| `Translations::Languages()` | Every language, same fields as in JS. |
| `Translations::Lookup($catalog, $text, $context = null)` | A translation of text from the database, or `null`. |
| `Translations::Normalise($text)` | The text the way `Lookup()` reads it. |
| `Translations::Id($message, $context = null)` | The id Lingui gives a string. |

For other plugins, like [WeblateConnector](WeblateConnector.md), there's `Translations::SetWrapper($callable, $jsFile)`, which gets the id and text of every translated string and returns what to show, and `Translations::SetLocalePicker($callable)`, which returns a code to use no matter what the visitor picked. `$jsFile` is a file in the npm package's `src` that exports `wrap(id, text)`.
