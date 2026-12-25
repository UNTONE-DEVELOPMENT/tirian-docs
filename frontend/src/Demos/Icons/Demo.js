import "tirian/icons/lucide.css";
import "tirian/icons/lucide-bold.css";
import "tirian/icons/phosphor.css";
import "tirian/icons/phosphor-fill.css";
import "tirian/icons/phosphor-duotone.css";
import "tirian/icons/iconoir.css";
import "tirian/icons/iconoir-solid.css";
import { D2, Icons } from "tirian";

const types = [
    "Lucide_Regular",
    "Lucide_Bold",
    "Phosphor_Regular",
    "Phosphor_Fill",
    "Phosphor_Duotone",
    "Iconoir_Regular",
    "Iconoir_Solid",
];

const icons = D2.Div("demo-icons", () => {
    for (const type of types) {
        const icon = D2.IconExt("heart", Icons[type]);
        icon.setAttribute("tooltip", type);
    }
});

const outer = document.getElementById("demo-icons");
outer.appendChild(icons);
