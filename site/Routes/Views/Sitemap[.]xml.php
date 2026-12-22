<?php
use Tirian\Frontend\Sitemap;

Sitemap::Cached(86400, function () {
    Sitemap::Add("/");
    Sitemap::AddContent();
});
