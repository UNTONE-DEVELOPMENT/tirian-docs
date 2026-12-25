---
title: Roles
order: 12
---

The Roles plugin gives users roles, and roles [permissions](../Permissions.md).

```php
$app->Enable(Roles::class);
```

It adds the `Tirian_Roles` and `Tirian_Role_Assignments` tables, so run `./harmony db:migrate` after enabling it. Then make yourself an admin:

```bash
./harmony roles:give 1 SuperAdmin
```

From then on `Permissions::Has()`, the `permission` route key and `HasPermission` in JS go by the roles someone has.

## Your own roles

Two roles are always there:

| Key | What it does |
| --- | --- |
| `SuperAdmin` | Can do everything. |
| `Banned` | Can't do anything that checks a permission, whatever other roles they have. |

The rest are up to the site. A role is a row in `Tirian_Roles`, so add yours in a [migration](../Database/Migrations.md):

```php
$this->table('Tirian_Roles')
    ->insert([
        'Key' => 'Moderator',
        'Name' => 'Moderator',
        'Short_Name' => 'Mod',
        'Colour' => '#7cc4ff',
        'Permissions' => '["comment.delete", "report.*"]',
        'Blocked_Permissions' => '[]',
    ])
    ->saveData();
```

| Column | What it's for |
| --- | --- |
| `Key` | The name code uses for it. Ids are different on every site, so don't use those. |
| `Name`, `Short_Name` | What visitors see. |
| `Colour` | For badges, can be `NULL`. |
| `Permissions` | A JSON list of what it can do. |
| `Blocked_Permissions` | A JSON list of what it can't do, even when another role can. |

How the lists are matched is in [Permissions](../Permissions.md#matching).

A muted role would be `[]` and `["comment.post"]`, with `Permissions::Has("comment.post", true)` where comments are posted.

## Giving and taking

```php
use Tirian\Plugins\Roles\Roles;

Roles::Give($userId, "Moderator");
Roles::Take($userId, "Moderator");
```

Both work right away, the user doesn't have to log in again. A key that doesn't exist throws an error.

> [!WARNING]
> They don't check who's asking, so do that first.

`Banned` only counts where a permission is checked. It doesn't log anyone out or keep them from logging in.

## Showing roles

```php
foreach (Roles::For($userId) as $role) {
    echo e($role["Name"]);
}
```

For a list of people, like comments, get them all in one query:

```php
$roles = Roles::ForUsers([4, 12, 19]);
$roles[12]; // [] when they have none
```

Each role has an `ID`, `Key`, `Name`, `Short_Name` and `Colour`. The permissions are left out, so it's fine to send to the page.

## Commands

| Command | What it does |
| --- | --- |
| `roles:list` | Lists every role, how many users have it and what it can do. |
| `roles:give <user id> <role key>` | Gives a user a role. |
| `roles:take <user id> <role key>` | Takes it away again. |

## Reference

| Method | What it does |
| --- | --- |
| `Roles::All()` | Every role. |
| `Roles::Get($key)` | One role, or `null`. |
| `Roles::For($userId)` | The roles a user has. |
| `Roles::ForUsers($userIds)` | The same for several users, by user id. |
| `Roles::UserHas($userId, $key)` | Whether a user has a role. To decide what someone can do, check a permission instead. |
| `Roles::Give($userId, $key)` | Gives a user a role, fine when they already have it. |
| `Roles::Take($userId, $key)` | Takes it away. |
