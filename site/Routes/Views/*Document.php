<$route
cache 60
$>
<?php

use App\UI\Demos;
use App\UI\Nav;
use Tirian\Frontend\Content;
use Tirian\Frontend\Embed;
use Tirian\Frontend\Markdown;
use Tirian\Frontend\View;

View::Layout("Docs");

$title = basename(Content::$path);
if (isset(Content::$meta["title"])) {
    $title = Content::$meta["title"];
}
Embed::SetTitle($title);
if (isset(Content::$meta["description"])) {
    Embed::SetDescription(Content::$meta["description"]);
}

$neighbours = Nav::Neighbours(Content::$path);
?>
<article class="markdown">
    <h1><?= e($title) ?></h1>
    <?php if (isset(Content::$meta["description"])) { ?>
        <p class="lead"><?= e(Content::$meta["description"]) ?></p>
    <?php } ?>
    <?= Demos::Fill(Markdown::Parse(Content::$text)) ?>
</article>
<nav class="docs-pager">
    <?php if ($neighbours["previous"] !== null) { ?>
        <a class="docs-pager-link previous" href="<?= e($neighbours["previous"]["path"]) ?>">
            <span class="docs-pager-label">Previous</span>
            <span><?= e($neighbours["previous"]["title"]) ?></span>
        </a>
    <?php } else { ?>
        <span></span>
    <?php } ?>
    <?php if ($neighbours["next"] !== null) { ?>
        <a class="docs-pager-link next" href="<?= e($neighbours["next"]["path"]) ?>">
            <span class="docs-pager-label">Next</span>
            <span><?= e($neighbours["next"]["title"]) ?></span>
        </a>
    <?php } ?>
</nav>
