<?php

require_once __DIR__ . '/../vendor/autoload.php';

use Tirian\App;

use Tirian\Plugins\Deploy\Deploy;

$app = new App();
$app->Enable(Deploy::class);

// every file in app/docs is a page, rendered by app/views/*document.php
$app->ContentView("app/docs", "*document", "/docs/");

return $app;
