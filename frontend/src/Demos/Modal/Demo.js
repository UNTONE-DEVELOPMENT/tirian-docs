import "tirian/icons/lucide.css";
import { Modal, ModalButton, ModalIcon } from "tirian/ui";

const button = document.getElementById("demo-delete");

function Delete() {
    button.innerText = "Deleted";
    button.disabled = true;
}

button.addEventListener("click", () => {
    const modal = new Modal(
        "Delete playlist?",
        "The tracks in it stay on UNTONE Music.",
        [
            new ModalButton("Delete", () => {
                Delete();
                modal.close();
            }, { style: "danger" }),
            new ModalButton("Cancel", () => {
                modal.close();
            }, { focused: true }),
        ],
        new ModalIcon("trash", "#e5484d"),
    );
});
