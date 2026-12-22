---
title: Mail
order: 7
---

The Mail plugin sends mail through an SMTP server.

```php
$app->Enable(Mail::class);
```

It needs PHPMailer, which isn't installed with the framework:

```bash
composer require phpmailer/phpmailer
```

## Config

| Key | Type | Default | What it's for |
| --- | --- | --- | --- |
| `MAIL_HOST` | string | | The SMTP server. Required. |
| `MAIL_PORT` | int | `465` | 465 is encrypted from the start, any other port upgrades with STARTTLS. |
| `MAIL_USER` | string | | Required. |
| `MAIL_PASS` | string | | Required. |
| `MAIL_FROM` | string | `MAIL_USER` | The address it's sent from. |
| `MAIL_FROM_NAME` | string | | The name next to it. |

## Sending

```php
use Tirian\Plugins\Mail\Mail;

Mail::Send("someone@example.com", "Your code", "<h1>123456</h1>", "Your code is 123456");
```

The last one is the plain text version, for mail apps that don't show HTML. Pass `null` as the HTML to only send text. A fifth argument sets who replies go to, as an address or `[address, name]`.

It throws when the mail couldn't be sent.

## In dev

With `DEV=true` and no `MAIL_` keys set, nothing is sent. The text goes to the PHP log instead, so you can copy a code out of the `./harmony dev` output.
