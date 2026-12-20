<?php

require_once __DIR__ . '/../vendor/autoload.php';

use Tirian\App;

// shared by public/index.php and harmony
$app = new App();

// every file in app/docs is a page, rendered by app/views/*document.php
$app->ContentView("app/docs", "*document", "/docs/");

return $app;
