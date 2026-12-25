import { D2 } from "tirian";

const picked = document.getElementById("demo-picked");

const release = D2.Dropdown([
    { category: "Rautus" },
    { name: "badvibes!", value: "badvibes" },
    { category: "BVLK" },
    { name: "NOKIA FLOW", value: "nokia-flow" },
    { category: "Lexder" },
    { name: "Breathing", value: "breathing" },
    { name: "OBSESSED", value: "obsessed" },
    { category: "KuroFurtex" },
    { name: "Midway Through", value: "midway-through" },
    { category: "iBug" },
    { name: "Russet Dreams", value: "russet-dreams" },
], "badvibes", true, (value) => {
    picked.innerText = "/release/" + value;
});

const outer = document.getElementById("demo-release");
outer.appendChild(release);
