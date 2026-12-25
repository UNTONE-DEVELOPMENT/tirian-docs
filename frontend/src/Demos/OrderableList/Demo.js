import "tirian/icons/lucide.css";
import { D2 } from "tirian";
import { OrderableData } from "tirian/ui";

class TrackList extends OrderableData {
    render(track) {
        let handle;
        const el = D2.Div("demo-track", () => {
            handle = D2.Div("demo-track-handle", () => {
                D2.Icon("grip-vertical");
            });
            D2.Div("", () => {
                D2.Text("p", track.Name);
                D2.Text("p", track.Artist, "demo-track-artist");
            });
            D2.Text("p", track.Length, "demo-track-length");
        });
        el._dragHandle = handle;
        return el;
    }

    change() {
        // save this.items here
    }
}

// Festive Aspect, Vol. 2
const tracks = new TrackList();
tracks.items = [
    {
        ID: 1,
        Name: "Christmas Lights",
        Artist: "iBug",
        Length: "3:24",
    },
    {
        ID: 2,
        Name: "Cold Snowzone",
        Artist: "KuroFurtex",
        Length: "4:20",
    },
    {
        ID: 3,
        Name: "wish! (upon a star)",
        Artist: "Frosty",
        Length: "2:23",
    },
    {
        ID: 4,
        Name: "Merry Bass-mas",
        Artist: "MIKAZE",
        Length: "2:41",
    },
    {
        ID: 5,
        Name: "All I Want For Christmas",
        Artist: "DJ Stuiter",
        Length: "2:38",
    },
];
tracks.renderList();

const outer = document.getElementById("demo-tracks");
outer.appendChild(tracks.list);
