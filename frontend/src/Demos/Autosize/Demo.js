import { UpdateAutosize } from "tirian/ui";

const input = document.getElementById("demo-message");
const button = document.getElementById("demo-send");

button.addEventListener("click", () => {
    input.value = "";
    UpdateAutosize(input);
});
