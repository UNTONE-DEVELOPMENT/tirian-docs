<?php

namespace App\UI;

use RuntimeException;
use Tirian\Utils\Utils;

// <div demo="Toasts"></div> in a page becomes the code and preview of frontend/src/Demos/Toasts
// add stacked to put the preview under the code, for wide things
class Demos
{
    // in the order of the tabs, the last one that exists starts open
    const FILES = [
        "html" => "HTML",
        "css" => "CSS",
        "js" => "JavaScript",
    ];

    static function Fill($html)
    {
        return preg_replace_callback('/<div demo="(\w+)"( stacked)?><\/div>/', function ($match) {
            return self::Render($match[1], isset($match[2]));
        }, $html);
    }

    private static function Files($name)
    {
        $folder = Utils::GetRootPath() . "/frontend/src/Demos/" . $name;
        $files = [];
        foreach (self::FILES as $type => $title) {
            $file = $folder . "/Demo." . $type;
            if (file_exists($file)) {
                $files[$type] = trim(file_get_contents($file));
            }
        }
        if (count($files) == 0) {
            throw new RuntimeException("Demo '$name' not found, expected files in $folder");
        }
        return $files;
    }

    private static function Render($name, $stacked)
    {
        $files = self::Files($name);
        $open = array_key_last($files);
        $class = "demo";
        if ($stacked) {
            $class .= " stacked";
        }

        ob_start();
        ?>
        <div class="<?= $class ?>" demo="<?= e($name) ?>">
            <div class="demo-code" otab-container="" otab-default="<?= $open ?>" otab-no-history otab-no-scroll>
                <div class="demo-tabs">
                    <?php foreach ($files as $type => $text) { ?>
                        <button type="button" class="demo-tab" otab-button="<?= $type ?>"><?= self::FILES[$type] ?></button>
                    <?php } ?>
                </div>
                <?php foreach ($files as $type => $text) { ?>
                    <?php
                    $class = "demo-file";
                    if ($type != $open) {
                        $class .= " otab-hidden";
                    }
                    ?>
                    <pre class="<?= $class ?>" otab-name="<?= $type ?>"><code class="language-<?= $type ?>"><?= e($text) ?></code></pre>
                <?php } ?>
            </div>
            <div class="demo-preview"><?= $files["html"] ?? "" ?></div>
        </div>
        <?php
        return ob_get_clean();
    }
}
