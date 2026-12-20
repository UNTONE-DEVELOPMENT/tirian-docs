---
title: Requests
order: 2
---

The request functions talk to your [api routes](../routing/api.md). They send JSON, add the CSRF token, unpack the response, and deal with errors so each call site doesn't have to.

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
| `success: -1` | An error toast with a "More Info" button showing the error. Throws a `RequestError`. |
| `success: -2` | A toast showing `message`. Doesn't throw, the response is returned. |
| `message: "no_permission"` | A toast and a throw. |
| `message: "rate_limited"` | A toast and a throw. |
| HTTP 400, 401, 403, 404, 503 | Throws a `RequestError` with `status` and `body`. |
| anything else | Returned. |

So in practice you check `success === true` and leave the rest alone.

- **Packed lists.** [Packed responses](../routing/api.md#packed-responses) are unpacked back into normal arrays of objects.
- **Non-JSON answers** are returned as a string.

## Functions

| Function | What it's for |
| --- | --- |
| `DoRequest(method, url, data, options)` | A normal request. |
| `DoRequestWithLoader(method, url, data, loadingText, options)` | The same, with a full screen loader while it runs. |
| `DoRequestWithFile(method, url, data, options)` | Sends `data` as `multipart/form-data`, for `File` and `Blob` values. |
| `DoRequestCache(method, url, data, ttl, options)` | Cached for `ttl` seconds (5 by default) in IndexedDB. Identical requests in flight at the same time share one. |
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

The toast texts are in `Requests.strings`:

```js
import { Requests } from "tirian";

Requests.strings.rate_limited = "Too fast, wait a moment.";
```

### Messages

`Requests.OnMessage()` runs your own code for a response message, and replaces the default toast for it:

```js
Requests.OnMessage("no_permission", () => {
    location.href = "/login";
});
```

### Hooks

Hooks change every request, or one request through `options.hooks`. Each `Hook()` call returns a function that removes it.

| Hook | Gets | Used for |
| --- | --- | --- |
| `request` | `req` | Changing `req.url`, `req.body` or `req.headers` before sending. |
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
