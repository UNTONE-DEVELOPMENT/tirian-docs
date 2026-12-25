import { PushToast } from "tirian/ui";

const texts = {
    default: "Five new Christmas tracks!",
    success: "Release published",
    info: "NOKIA FLOW is out now",
    warning: "This release has no cover yet",
    error: "Couldn't save the tracklist",
};

const buttons = document.querySelectorAll("[toast]");
for (const button of buttons) {
    const theme = button.getAttribute("toast");
    button.addEventListener("click", () => {
        PushToast({ theme, content: texts[theme] });
    });
}

const retry = document.getElementById("demo-retry");
retry.addEventListener("click", () => {
    PushToast({
        theme: "error",
        content: "Couldn't save the tracklist",
        buttons: {
            "Try again": () => {
                PushToast({
                    theme: "success",
                    content: "Tracklist saved",
                });
            },
        },
    });
});
