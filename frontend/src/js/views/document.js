import { D2 } from "tirian";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import php from "highlight.js/lib/languages/php";
import sql from "highlight.js/lib/languages/sql";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("css", css);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("js", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("php", php);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("html", xml);
hljs.registerLanguage("yaml", yaml);

for (const code of document.querySelectorAll(".markdown pre code")) {
    hljs.highlightElement(code);
}

BuildToc();

// "on this page" from the h2s and h3s, the current section lights up while scrolling
function BuildToc() {
    const toc = document.querySelector(".docs-toc");
    const headings = document.querySelectorAll(".markdown h2, .markdown h3");
    if (!toc || headings.length < 2) {
        return;
    }

    const links = new Map();
    const inner = D2.Div("docs-toc-inner", () => {
        D2.Text("div", "On this page", "docs-toc-title");
        for (const heading of headings) {
            const anchor = heading.querySelector(".heading-permalink");
            if (!anchor) {
                continue;
            }
            const text = heading.firstChild.textContent;
            const link = D2.Link(text, "docs-toc-link " + heading.tagName.toLowerCase(), "#" + anchor.id);
            links.set(heading, link);
        }
    });
    toc.appendChild(inner);

    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) {
                continue;
            }
            for (const link of links.values()) {
                link.classList.remove("active");
            }
            links.get(entry.target).classList.add("active");
        }
    }, { rootMargin: "0px 0px -70% 0px" });

    for (const heading of links.keys()) {
        observer.observe(heading);
    }
}
