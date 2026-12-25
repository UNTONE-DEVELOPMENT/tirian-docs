import { Markdown } from "tirian/markdown";

const input = document.getElementById("demo-markdown");
const output = document.getElementById("demo-output");

function Draw() {
    output.innerHTML = Markdown(input.value);
}

input.addEventListener("input", Draw);
Draw();
