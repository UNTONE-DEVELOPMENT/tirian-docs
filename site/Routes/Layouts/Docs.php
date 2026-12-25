<?php

use App\UI\Nav;
use Tirian\Frontend\Content;
use Tirian\Frontend\View;

View::Layout("Base");

$currentTab = Nav::TabFor(Content::$path);
?>
<div class="docs">
    <aside class="docs-sidebar" page-persist="sidebar-<?= e($currentTab) ?>" page-links>
        <a class="docs-logo" href="/">
            <img src="/img/tirian-logo-for-black-bg.svg" alt="Tirian" width="486" height="211">
        </a>
        <?php foreach (Nav::Sections($currentTab) as $section) { ?>
            <div class="docs-nav-section">
                <?php if ($section["title"] != "") { ?>
                    <?php if ($section["path"] !== null) { ?>
                        <?php
                        $class = "docs-nav-heading";
                        if ($section["path"] == Content::$path) {
                            $class .= " active";
                        }
                        ?>
                        <a class="<?= $class ?>" href="<?= e($section["path"]) ?>"><?= e($section["title"]) ?></a>
                    <?php } else { ?>
                        <span class="docs-nav-heading"><?= e($section["title"]) ?></span>
                    <?php } ?>
                <?php } ?>
                <?php foreach ($section["pages"] as $page) { ?>
                    <?php
                    $class = "docs-nav-link";
                    if ($page["path"] == Content::$path) {
                        $class .= " active";
                    }
                    ?>
                    <a class="<?= $class ?>" href="<?= e($page["path"]) ?>"><?= e($page["title"]) ?></a>
                <?php } ?>
            </div>
        <?php } ?>
    </aside>
    <main class="docs-main">
        <nav class="docs-tabs">
            <?php foreach (Nav::Tabs() as $tab) { ?>
                <?php
                $class = "docs-tab";
                if ($tab["title"] == $currentTab) {
                    $class .= " active";
                }
                ?>
                <a class="<?= $class ?>" href="<?= e($tab["path"]) ?>"><?= e($tab["title"]) ?></a>
            <?php } ?>
        </nav>
        <?= View::$currentContent ?>
        <?php View::Partial("Footer"); ?>
    </main>
    <aside class="docs-toc"></aside>
</div>
