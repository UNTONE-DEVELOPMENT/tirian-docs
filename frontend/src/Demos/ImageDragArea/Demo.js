import "tirian/elements/image-drag-area.js";

const area = document.getElementById("demo-photos");
const count = document.getElementById("demo-count");

area.addEventListener("change", () => {
    count.innerText = area.files.length + " picked";
});
