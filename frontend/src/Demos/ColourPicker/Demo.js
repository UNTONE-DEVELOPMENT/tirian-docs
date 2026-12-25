import { ColourPicker } from "tirian/ui";

const button = document.getElementById("demo-accent");
const text = document.getElementById("demo-hex");
button.style.background = "#ff2335";

new ColourPicker(button, "#ff2335", (hex) => {
    button.style.background = hex;
    text.innerText = hex;
});
