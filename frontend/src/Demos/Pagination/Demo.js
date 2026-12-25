const PER_PAGE = 10;
const TOTAL = 136;

const pages = document.getElementById("demo-pages");
const range = document.getElementById("demo-range");

function Show(page) {
    const first = page * PER_PAGE + 1;
    const last = Math.min(first + PER_PAGE - 1, TOTAL);
    range.innerText = `Releases ${first} to ${last}`;
}

pages.addEventListener("page", (e) => {
    Show(e.page);
});
pages.initialize(PER_PAGE, TOTAL, { broadcast: false });
Show(pages.page);
