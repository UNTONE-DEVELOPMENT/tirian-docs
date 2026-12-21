<?php

require_once __DIR__ . '/vendor/autoload.php';

use Tirian\App;

use Tirian\Plugins\Deploy\Deploy;

$app = new App();
$app->Enable(Deploy::class);

// every file in site/Content/Docs is a page, rendered by site/Routes/Views/*Document.php
$app->ContentView("Docs", "*Document", "/docs/");

return $app;
