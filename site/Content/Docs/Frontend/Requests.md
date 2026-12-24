---
title: Requests
order: 2
---

The request functions talk to your [api routes](../Backend/Routing/Api.md). They send JSON, add the CSRF token, unpack the response, and deal with errors so each call site doesn't have to.

```js
import { DoRequest } from "tirian";

const response = await DoRequest("POST", "/api/notes/create", { body: "hello" });
if (response.success === true) {
    console.log(response.content.ID);
}
```

## What they do for you

- **JSON.** The data is sent as JSON, and Tirian merges it into `$_POST` on the server.
- **CSRF.** The token from the page's `<meta name="csrf-token">` goes in `X-CSRF-Token` on same origin requests. Pass `{ csrf: false }` in the options to leave it out.
- **Errors.** The response is checked against Tirian's response shape:

| Response | What happens |
| --- | --- |
| has an `alert` | See [alerts](#alerts). |
| HTTP 5xx without JSON | The same as a `system_error` alert. |
| HTTP 413 | A toast saying the file is too big. Throws a `RequestError`. |
| any other HTTP 4xx or 5xx | Throws a `RequestError` with `status` and `body`, no toast. |
| anything else | Returned. |

So in practice you check `success === true` and leave the rest alone.

If you catch a `RequestError` and show your own message, check `error.shown` first. It's `true` when a toast already went up for it.

- **Packed lists.** [Packed responses](../Backend/Routing/Api.md#packed-responses) are unpacked back into normal arrays of objects.
- **Non-JSON answers** are returned as a string.

## Alerts

An [alert](../Backend/Routing/Api.md#alerts) in a response is dealt with before your code gets it:

| `alert` | What happens | Your code |
| --- | --- | --- |
| `system_error` | A toast with a "More Info" button showing the error. | stops |
| `restricted` | A toast. | stops |
| `logged_out` | A toast with a button to `/login`. | stops |
| `page_expired` | A toast with a reload button. | stops |
| `rate_limited` | A toast. | stops |
| `maintenance` | A toast. | stops |
| `message` | A toast showing `message`. | carries on |
| anything else | A toast showing `message`. | stops |

"Stops" means a `RequestError` is thrown with `shown: true`. Its `message` is the alert.

Without an `alert`, these messages still count as one: `backend_error`, `no_permission`, `rate_limited` and `maintenance`. Use another message for something the page handles itself.

`Requests.OnAlert()` runs your own code for an alert. It works for your own alerts, and replaces what's built in for the others:

```js
import { Requests } from "tirian";

Requests.OnAlert("needs_supporter", (response) => {
    ShowSupporterPopup();
});
```

It returns a function that removes it again.

The old `success: -1` and `success: -2` still work, as `system_error` and `message`.

## Functions

| Function | What it's for |
| --- | --- |
| `DoRequest(method, url, data, options)` | A normal request. |
| `DoRequestWithLoader(method, url, data, loadingText, options)` | The same, with a full screen loader while it runs. |
| `DoRequestWithFile(method, url, data, options)` | Sends `data` as `multipart/form-data`, for `File` and `Blob` values. |
| `DoRequestCache(method, url, data, ttl, options)` | Cached for `ttl` seconds (5 by default) in IndexedDB, only when `success` is `true`. Identical requests in flight at the same time share one. |
| `BustCache(method, url, data, options)` | Drops a cached response. |
| `UploadToSignedUrl(url, file, contentType, onProgress)` | Uploads a file with a `PUT` to a presigned bucket url. |

For `GET` requests, put parameters in the url and pass `null` as the data.

### Options

| Option | What it does |
| --- | --- |
| `headers` | Extra headers. |
| `signal` | An `AbortSignal` to cancel the request. |
| `retries` | How many times to retry when the network fails. 0 by default. |
| `onProgress` | `(fraction, event)` upload progress, from 0 to 1. |
| `csrf` | `false` to skip the CSRF header. |
| `hooks` | Hooks for this request only, see below. |

```js
const response = await DoRequestWithFile("POST", "/api/avatar/upload", { file: input.files[0] }, {
    onProgress: (fraction) => {
        bar.style.width = (fraction * 100) + "%";
    },
});
```

## Loading indicator

If the page has an element with `id="request-loader"`, the `loader-hidden` class is taken off it while any request runs and put back after. Use it for a small spinner in the header.

## Changing the defaults

### Texts

The toast texts are in `Requests.strings`, the default text of an alert is under its name:

```js
import { Requests } from "tirian";

Requests.strings.rate_limited = "Too fast, wait a moment.";
```

### Hooks

Hooks change every request, or one request through `options.hooks`. Each `Hook()` call returns a function that removes it.

| Hook | Gets | Used for |
| --- | --- | --- |
| `request` | `req` | Changing `req.url`, `req.body` or `req.headers` before sending. |
| `received` | `resp` | Watching what comes back: `resp.status`, `resp.data` and `resp.req`. Runs for every answer, also the ones a `response` hook sends again. |
| `response` | `resp, ctx` | Looking at the answer. Return `ctx.Retry(extraData)` to send it again with extra data, up to two times. |
| `cacheKey` | `key, info` | Changing the key `DoRequestCache` uses. |

```js
// ask for a captcha and send the request again
Requests.Hook("response", async (resp, ctx) => {
    if (resp.data?.message !== "captcha_required") {
        return;
    }
    const token = await ShowCaptcha();
    return ctx.Retry({ captcha: token });
});
```
