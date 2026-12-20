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
</head>
<body>
<div class="site-top">
    <a class="site-logo" href="/">
        <img src="/img/tirian-logo-for-black-bg.svg" alt="Tirian" width="486" height="211">
    </a>
    <button class="site-menu-toggle" type="button" aria-label="Menu">Menu</button>
</div>
<?= View::$currentContent ?>
</body>
</html>
