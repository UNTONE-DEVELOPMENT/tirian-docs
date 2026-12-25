<?php

require_once __DIR__ . '/vendor/autoload.php';

use Tirian\App;
use Tirian\Frontend\Embed;

use Tirian\Plugins\Deploy\Deploy;
use Tirian\Plugins\PageRouter\PageRouter;
use Tirian\Plugins\WeblateConnector\WeblateConnector;
use Tirian\Routing;

$app = new App();
$app->Enable(Deploy::class);
$app->Enable(PageRouter::class);

Embed::SetSiteName("Tirian");
Embed::SetTitleFormat("{title} - Tirian");

// every file in site/Content/Docs is a page, rendered by site/Routes/Views/*Document.php
$app->ContentView("Docs", "*Document", "/docs/");

// the copy of the bridge weblate loads for every site, neither plugin has to be on for it
Routing::AddRoute("GET", WeblateConnector::BRIDGE_PATH, [WeblateConnector::class, "ServeBridge"]);

return $app;
