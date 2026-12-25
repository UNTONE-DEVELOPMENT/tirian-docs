---
title: UserText
order: 15
---

For text your users write and other people see, like bios, forum posts and descriptions. It's markdown with some HTML and @mentions, and the same everywhere you use it.

```php
use Tirian\Plugins\UserText\UserText;

<div class="markdown"><?= UserText::Render($user["Bio"]) ?></div>
```

`Render` gives safe HTML, don't put `e()` around it. `null` is an empty string. Save what someone typed as it is and render it when it's shown.

For your own text, like docs and legal pages, use [`Markdown::Parse()`](../Routing/ContentViews.md#markdown). That one keeps all HTML.

## What people can use

Markdown with tables, strikethrough, task lists and links that are just an address. Every new line is a line break. Headings don't get ids. Faces like `>:3` at the start of a line stay faces, they don't become a quote.

| HTML | |
| --- | --- |
| Text | `strong` `b` `em` `i` `u` `s` `del` `small` `sub` `sup` `span` `font` `code` |
| Structure | `p` `br` `hr` `h1` to `h6` `div` `center` `pre` `blockquote` `ul` `ol` `li` `a` `img`, and tables |
| Attributes | `href`, `src`, `alt`, `align`, `color` on `font`, `start` on `ol` |
| In `style` | `color`, `background-color`, `font-size` up to 48px, `font-weight`, `font-style`, `text-align`, `text-decoration`, `opacity` |

Everything else is taken out, classes and ids too. Tags that were never closed get closed, so a broken bio can't break the page around it.

Links can be `http`, `https`, `mailto` or relative. Ones to other sites get `rel="nofollow ugc noopener"`.

Images have to be on another domain than your site, otherwise someone could post `![](/logout)`. They load straight from there, so that site can see the IP of everyone who looks at the page.

## Without formatting

```php
Embed::$description = UserText::Plain($post["Description"], 300);
```

`Plain` is for link previews, Discord and notifications. The second argument is the most characters it can have, longer text ends in `…`. It isn't escaped, so it needs `e()` on a page.

> [!NOTE]
> `Embed::SetDescription()` takes out HTML, and thinks the `<3` in "I <3 you" is a tag. Set `Embed::$description` instead.

## Mentions and previews

`Render` and `Plain` work on their own. Enable the plugin for mentions, and for previews in the editor:

```php
$app->Enable(UserText::class, [
    'mentions' => [Mentions::class, 'Render'],
]);
```

Tirian finds the mentions, your function says what they become. It gets every handle in a text at once, in lowercase and without the `@`, so one query is enough. Give back the HTML for each, and leave out the ones that don't exist. They stay text.

```php
// app/Mentions.php
static function Render($handles)
{
    $marks = implode(", ", array_fill(0, count($handles), "?"));
    $users = Connection::execSelect("SELECT Handle FROM Users WHERE Handle IN ($marks)", str_repeat("s", count($handles)), $handles);

    $mentions = [];
    foreach ($users as $user) {
        $mentions[strtolower($user["Handle"])] = "<a href='/@" . e($user["Handle"]) . "'>@" . e($user["Handle"]) . "</a>";
    }
    return $mentions;
}
```

> [!WARNING]
> What you give back goes on the page as it is, so use `e()` on everything from the database.

An `@` in code, a link or an email address isn't a mention, and neither is `@name.example.com`. A text can have 100 different ones, the rest stay text.

`UserText::AddMentions($html)` only does the mentions, for HTML you trust.

## In the editor

Give the [markdown editor](../../Frontend/UI/TextEditor.md) a `user-text` attribute, with the classes your page has around the text:

```html
<advanced-text-field-v2 user-text="markdown"></advanced-text-field-v2>
```

Its preview comes from the server then, so it's what people will see. You can ask for the HTML yourself too:

```js
import { RenderUserText } from "tirian/user-text";

const html = await RenderUserText(text);
```

It's `null` when the server couldn't, like for text over 20000 characters. Previews need the [Session plugin](Session.md) and someone who's logged in, 90 a minute at most.
