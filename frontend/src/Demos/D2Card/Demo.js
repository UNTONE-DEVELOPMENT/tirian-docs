import { D2 } from "tirian";

const release = {
    title: "Festive Aspect, Vol. 2",
    genre: "Christmas",
    url: "https://untonemusic.com/release/festive-aspect-2",
    cover: "https://music-assets.untone.uk/release/festive-aspect-2/cover.jpg",
};

const card = D2.Div("demo-release-card", () => {
    D2.Image("", release.cover, null, release.title);
    D2.Text("h3", release.title);
    D2.Text("p", release.genre, "dim");
    D2.Link("Listen", "button", release.url);
});

const outer = document.getElementById("demo-releases");
outer.appendChild(card);
