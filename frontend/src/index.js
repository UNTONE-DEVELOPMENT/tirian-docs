import "tirian/css/index.css";
import "./Css/Vars.css";
import "./Css/Site.css";
import { Tirian } from "tirian";

const tirian = new Tirian();
tirian.Start();

// the sidebar slides in on small screens
const toggle = document.querySelector(".site-menu-toggle");
if (toggle) {
    toggle.addEventListener("click", () => {
        document.body.classList.toggle("menu-open");
    });
    window.addEventListener("tirian:page-change", () => {
        document.body.classList.remove("menu-open");
    });
}
