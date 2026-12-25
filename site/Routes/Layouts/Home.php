<?php

use Tirian\Frontend\Content;
use Tirian\Frontend\View;

View::Layout("Base");
?>


<div class="home-header">
    <img src="/img/tirian-logo-for-white-bg.svg">
</div>

<div class="links">
    <a href="/docs/guide">
        <h1>Documentation</h1>
    </a>
    <a href="/docs/guide/getting_started">
        <h1>Getting Started</h1>
    </a>
</div>

<div class="read">
    <h1>Tirian is a work-in-progress PHP/Vite framework with React and Svelte support by UNTONE</h1>
    <p>We're still working hard on this, and it's not yet ready for use. Please check back later!</p>
</div>

<?php View::Partial("Footer"); ?>
