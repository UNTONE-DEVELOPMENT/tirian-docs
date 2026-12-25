import "tirian/icons/lucide.css";
import { GiveFeedback, PickSection, ReportBug } from "tirian/ui";

const bug = document.getElementById("demo-bug");
bug.addEventListener("click", async () => {
    const picked = await PickSection();
    if (picked === null) {
        return;
    }
    ReportBug({
        endpoint: "/api/demo/feedback",
        section: picked.section,
        name: picked.name,
    });
});

const feedback = document.getElementById("demo-feedback");
feedback.addEventListener("click", () => {
    GiveFeedback({
        endpoint: "/api/demo/feedback",
        section: "music/player",
        name: "Player",
    });
});
