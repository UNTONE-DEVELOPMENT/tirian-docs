<?php

use Tirian\Frontend\Embed;
use Tirian\Frontend\View;

$title = "Tirian";
if (Embed::$title !== null && Embed::$title != "Tirian") {
    $title = Embed::$title . " - Tirian";
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($title) ?></title>
    <link rel="icon" type="image/svg+xml" href="/img/tirian-icon-colour.svg">
    <?php View::EmbedTags(); ?>
    <?php View::Asset(); ?>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=REM:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">
</head>
<body>
<div class="site-top">
    <a class="site-logo" href="/">
        <img src="/img/tirian-logo-for-black-bg.svg" alt="Tirian" width="486" height="211">
    </a>
    <button class="site-menu-toggle" type="button" aria-label="Menu">Menu</button>
</div>
<?= View::$currentContent ?>

<div class="footer">
    <div>
        <img src="https://untone.org/public/img/branding/white_textmark.svg">
        <p>(C) UNTONE 2026</p>
    </div>
</div>
</body>
</html>
