---
title: Backend
order: 1
description: Everything that runs on the server.
---

| Section | What's in it |
| --- | --- |
| [Routing](Routing/Index.md) | How files become pages and endpoints, layouts, partials, route blocks and content views. |
| [Permissions](Permissions.md) | Who can do what, in PHP, on routes and in JS. |
| [Database](Database/Index.md) | Queries, migrations, database views and data controllers. |
| [Plugins](Plugins/Index.md) | Sessions, OAuth login, media, mail, deploys and the rest of what ships with Tirian. |
| [Services](Services/Index.md) | Long running Bun processes, for work that doesn't fit a request. |
| [Helpers](Helpers.md) | Discord webhooks, the visitor's IP and other small functions. |
| [Licences](Licences.md) | A list of the open source packages a site is built with. |

## Where it meets the frontend

Some things have a half on each side:

| Backend | Frontend |
| --- | --- |
| [Views](Routing/Views.md) | [Page scripts](../Frontend/Index.md#page-scripts) and [islands](../Frontend/Islands.md) |
| [API responses](Routing/Api.md) | [Requests](../Frontend/Requests.md) |
| [Media](Plugins/Media.md) | [Image drag area](../Frontend/UI/ImageDragArea.md) and [lightbox](../Frontend/UI/Lightbox.md) |
