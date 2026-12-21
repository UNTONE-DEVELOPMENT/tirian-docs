import "tirian/css/index.css";
import "./Css/Vars.css";
import "./Css/Site.css";
import { InitDebugPanel } from "tirian/ui";

InitDebugPanel();

// the sidebar slides in on small screens
const toggle = document.querySelector(".site-menu-toggle");
if (toggle) {
    toggle.addEventListener("click", () => {
        document.body.classList.toggle("menu-open");
    });
}
