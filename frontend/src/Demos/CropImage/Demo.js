import { CropImage } from "tirian/ui";

const image = document.getElementById("demo-cropped");
const button = document.getElementById("demo-crop");

button.addEventListener("click", async () => {
    const response = await fetch("/img/demos/anthera.webp");
    const blob = await response.blob();
    const file = new File([blob], "anthera.webp", {
        type: "image/webp",
    });

    const cropped = await CropImage(file, { ratio: 3 / 1 });
    if (cropped === null) {
        return;
    }
    image.src = URL.createObjectURL(cropped);
});
