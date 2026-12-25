import "tirian/icons/lucide.css";
import { D2 } from "tirian";

const form = D2.Div("demo-form", () => {
    D2.LimitedInput("Track name", "text", 40);
    D2.TextArea("Tell us about your demo", 3);
    D2.Dropdown([
        { name: "UNTONE Music", value: "untonemusic" },
        { name: "TONE::FURY", value: "tonefury" },
    ], "untonemusic");
    D2.Checkbox("I made this myself", true);
    D2.IconButton("send", "Submit demo", "cta");
    D2.Loader();
});

const outer = document.getElementById("demo-form");
outer.appendChild(form);
