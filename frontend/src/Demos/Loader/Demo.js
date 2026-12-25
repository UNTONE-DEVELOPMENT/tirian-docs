import { LoaderOverlay, LoaderPanelOverlay } from "tirian/ui";

const simple = document.getElementById("demo-loader");
simple.addEventListener("click", () => {
    const loader = new LoaderOverlay("Uploading cover.jpg...");
    setTimeout(() => loader.remove(), 2000);
});

const bar = document.getElementById("demo-progress");
bar.addEventListener("click", () => {
    const loader = new LoaderPanelOverlay("Uploading cover.jpg...", true);
    let progress = 0;

    const timer = setInterval(() => {
        progress += 0.1;
        loader.SetProgress(progress);
        if (progress > 0.7) {
            loader.SetText("Almost done...");
        }
        if (progress >= 1) {
            clearInterval(timer);
            loader.remove();
        }
    }, 300);
});
