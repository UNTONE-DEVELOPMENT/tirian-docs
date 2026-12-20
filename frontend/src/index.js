import "tirian/css/index.css";
import "./css/vars.css";
import "./css/site.css";
import { InitDebugPanel } from "tirian/ui";

InitDebugPanel();

// the sidebar slides in on small screens
const toggle = document.querySelector(".site-menu-toggle");
if (toggle) {
    toggle.addEventListener("click", () => {
        document.body.classList.toggle("menu-open");
    });
}
