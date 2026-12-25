---
title: Registration
order: 3
---

The Registration plugin is for sites where a first login isn't enough to make an account, because the visitor still has to pick a handle or agree to something. It remembers who they are until they're done. Without it, people get their account the moment they log in.

```php
$app->Enable(Session::class);
$app->Enable(Registration::class, [
    'allowed' => ['/terms', '/privacy'],
]);
$app->Enable(OauthLogin::class, [
    'provider' => 'untone',
    'on_login' => [Auth::class, 'OnLogin'],
]);
```

It needs the [Session](Session.md) plugin, enabled before it, and adds the `Tirian_User_Registrations` table, so run `./harmony db:migrate`.

| Option | What it's for |
| --- | --- |
| `path` | The page where people finish signing up. Defaults to `/register`. |
| `allowed` | Other pages they can open in the meantime, like the terms. |

## Starting

In [`on_login`](OauthLogin.md#on_login), return `Registration::Start()` for someone who doesn't have an account yet:

```php
static function OnLogin($login)
{
    $users = Connection::execSelect("SELECT ID FROM Users WHERE ID = ?", "i", [$login["id"]]);
    if (count($users) > 0) {
        return $users[0]["ID"];
    }
    return Registration::Start($login["id"], $login["username"]);
}
```

That sends them to `/register`. They're not logged in yet, so `Session::LoggedIn()` is still `false`.

The id is the one they're going to have, so this works when a user's id is the same as the provider's.

## The page

The page is yours. `Registration::Current()` is who's signing up, or `null` when nobody is:

```php
// site/Routes/Views/Register.php
<?php
use Tirian\Frontend\View;
use Tirian\Plugins\Registration\Registration;

$registration = Registration::Current();
if ($registration === null) {
    View::Redirect("/login");
}
View::Layout("Base");
?>
<h1>Hi <?= e($registration["Username"]) ?>, pick a handle</h1>
```

It has `User_ID`, `Username` and `Expires`.

## Finishing

Create the user, then call `Registration::Finish()`. It logs them in and returns the page they were on before they logged in:

```php
// site/Routes/Api/Register.php
<?php
namespace Site\Routes\Api;

use Site\DataControllers;
use Tirian\API\API;
use Tirian\API\ApiRoutes;
use Tirian\API\Response;
use Tirian\Plugins\Registration\Registration;

class Register extends ApiRoutes
{
    #[API(route: ['sameOrigin', 'rateLimit' => [10, 60]])]
    function Finish()
    {
        $registration = Registration::Current();
        if ($registration === null) {
            return Response::UserError("That took too long, log in again");
        }

        $user = DataControllers\Users::Create(["User_ID" => $registration["User_ID"], "Handle" => $_POST["handle"] ?? ""]);
        if (!$user->success) {
            return $user;
        }
        return new Response(true, "ok", Registration::Finish());
    }
}
```

> [!WARNING]
> Always take the id from `Current()`, never from what the visitor sends.

There's no session yet, so use `sameOrigin` and not `csrf`.

## When it ends

A registration is over after an hour, or as soon as the visitor opens any page that isn't `path` or in `allowed`. After that they have to log in again.

Only pages count, going by the same rules as [the last page](OauthLogin.md#going-back-to-the-last-page). Api calls, fragments, error pages, and pages with `cache` or `noSession` don't end it.

## Reference

| Method | What it does |
| --- | --- |
| `Registration::Start($id, $username)` | Starts one and returns the redirect to `path`. Starting again for the same user replaces the old one. |
| `Registration::Current()` | Who's signing up in this browser, or `null`. |
| `Registration::Finish()` | Logs them in and returns where to send them. Throws when nobody is signing up. |
| `Registration::Cancel()` | Forgets about it without logging anyone in. |
