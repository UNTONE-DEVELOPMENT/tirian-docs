import { D2 } from "tirian";
import { Overlay } from "tirian/ui";

const COVER = "https://music-assets.untone.uk"
    + "/release/festive-aspect-2/cover.jpg";

function Panel(close) {
    return D2.Div("panel demo-panel", () => {
        D2.Image("", COVER);
        D2.Text("h2", "Festive Aspect, Vol. 2");
        D2.Text("p", "5 tracks, 15 minutes");
        D2.Button("Close", "", close);
    });
}

const center = document.getElementById("demo-overlay");
center.addEventListener("click", () => {
    const panel = Panel(() => overlay.remove());
    const overlay = new Overlay(panel);
});

const side = document.getElementById("demo-side");
side.addEventListener("click", () => {
    const panel = Panel(() => overlay.remove());
    const overlay = new Overlay(
        panel, "left", "center", true
    );
});
