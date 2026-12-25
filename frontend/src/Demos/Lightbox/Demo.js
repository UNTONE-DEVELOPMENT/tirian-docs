import { Lightbox } from "tirian/ui";

const button = document.getElementById("demo-gallery");
button.addEventListener("click", () => {
    Lightbox.open([
        { src: "/img/demos/untone.webp", caption: "UNTONE" },
        { src: "/img/demos/anthera.webp", caption: "Anthera" },
        { src: "/img/demos/tonefury.webp", caption: "TONE::FURY" },
    ], 0);
});
