import { D2 } from "tirian";

// when Festive Aspect, Vol. 2 came out
const date = new Date("2025-12-15T00:00:00Z");
const now = new Date();

const times = D2.Div("", () => {
    D2.TimeText("p", now);
    D2.TimeText("p", date);
    D2.TimeText("p", date, "absolute");
    D2.Text("p", D2.TimeRelative(date, { mode: "approx" }));
    D2.Text("p", D2.TimeRelative(date, { mode: "large" }));
    D2.Text("p", D2.TimeFull(date, { time: "minutes" }));
});

const outer = document.getElementById("demo-times");
outer.appendChild(times);
