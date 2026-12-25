---
title: Media
order: 6
---

The Media plugin stores uploaded images in the site's bucket and makes the sizes the site asks for. Every file is kept once, keyed by the sha256 of the original, so the same image uploaded twice is stored once.

```php
$app->Enable(S3::class);
$app->Enable(Media::class);
```

It needs the [S3 plugin](S3.md), enabled before it. Resizing is done by the `MediaProcessor` [service](../Services/Index.md), which uses sharp on Bun, so run `./harmony install` and `./harmony db:migrate` after enabling it, and set the service up on the server.

## Config

| Key | Type | What it's for |
| --- | --- | --- |
| `MEDIA_URL` | string | The bucket's public url, e.g. `https://cdn.example.com`. Required. |

## Tables

| Table | What's in it |
| --- | --- |
| `Tirian_Media` | One row per file: `Hash`, `Perceptual_Hash`, `First_Uploader`, `Created`. |
| `Tirian_Media_Sizes` | Every file made for a hash, the original included. `Ready` is `0` queued, `1` processing, `10` done, `-1` failed. |

The app never stores urls, only hashes. Anything the app decides about an image (alt text, order, captions) lives in the app's own tables next to the hash.

## Uploading

For picking the files in the browser there's the [image drag area](../../Frontend/UI/ImageDragArea.md).

Say which sizes you want as boxes. An image is fitted inside the box and never made bigger than the original. `null` means no limit on that side.

```php
use Tirian\Plugins\Media\Media;

$hash = Media::Upload($_FILES["image"]["tmp_name"], [
    Media::Size("webp", null, 250),    // 250 tall
    Media::Size("webp", 1920, 1920),   // fits in 1920x1920
], Session::UserID());
```

`Upload` returns `null` for anything that isn't a jpg, png, gif or webp. It stores the original and queues the sizes, then returns straight away. The sizes show up within a second or two. Asking for sizes a hash already has, or that come out the same as one it has, does nothing.

Files land in the bucket as `media/{hash}/original.{ext}` and `media/{hash}/{width}_{height}.{format}`.

## Showing them

```php
$media = Media::GetHashes([$hash])[$hash];

Media::Min($media, null, 300);    // smallest size at least 300 tall
Media::Max($media, 1000, 1000);   // biggest size that fits in 1000x1000
Media::Original($media);
```

Boxes are real pixels: ask for double what's on screen for sharp images. `Min` and `Max` never hand out the original. `$media["Processing"]` is true while sizes are still being made.

For lists, `MapHashes` fetches every hash in one query:

```php
Media::MapHashes($items, "Cover", "Cover_Media");   // sets $item["Cover_Media"] on every row
```

`LightboxItem` turns media into an item for the [lightbox](../../Frontend/UI/Lightbox.md), the original at full size with the smallest size as its thumbnail:

```php
$items[] = Media::LightboxItem($media, $image["Alt_Text"], $image["Caption"]);
```

The alt text and caption are optional. It returns `null` when `$media` is `null`.

## Embeds

Some sites, Discord among them, won't show link preview images straight from a bucket url. `ProxyURL` gives the same file through the site:

```php
Embed::SetBannerImage(Media::ProxyURL($hash, "1920_1280.webp"));
```

That's `/media_proxy/{hash}/{file}`, served with a year long immutable cache, so Cloudflare only asks once. Use it for embeds only, page images should load from `MEDIA_URL`.

## Duplicates

```php
Media::Similar($hash, 10);   // [hash => distance] for other images within 10 bits, closest first
```

Each file gets a 64 bit perceptual hash when it's processed. Resized, recompressed or reformatted copies of an image land within a few bits of each other. It's for "you already uploaded this" hints, never for deciding two files are the same.

The hash doesn't exist until the processor has been over the file, so asking right after `Upload` finds nothing. Wait until `$media["Processing"]` is false. The same file uploaded twice is one hash, so `Similar` never lists it, look for the hash itself in your own table.

## Deleting

```php
Media::Delete($hash);
```

Removes every file and both rows.

> [!CAUTION]
> Check that nothing else uses the hash first, there's no way to get the files back.

Upload, delete and the processor all take the same per hash lock, so a file can't be deleted halfway through being processed.
