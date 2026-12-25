import { D2, View } from "tirian";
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

// each one is a file of its own, a page only downloads the ones on it
const demoStyles = import.meta.glob("../../Demos/*/Demo.css");
const demoScripts = import.meta.glob("../../Demos/*/Demo.js");

export default class Document extends View {
    async init() {
        // the old page is still there too, the new one comes first
        this.page = document.querySelector("[page-scope]");

        for (const code of this.page.querySelectorAll(".markdown pre code")) {
            hljs.highlightElement(code);
        }
        this.BuildToc();
        await this.StartDemos();
    }

    destroy() {
        super.destroy();
        if (this.observer) {
            this.observer.disconnect();
        }
    }

    // php already put the html and the code there, see app/UI/Demos.php
    async StartDemos() {
        const starting = [];
        for (const demo of this.page.querySelectorAll(".demo")) {
            starting.push(this.StartDemo(demo.getAttribute("demo")));
        }
        await Promise.all(starting);
    }

    async StartDemo(name) {
        const style = demoStyles["../../Demos/" + name + "/Demo.css"];
        if (style !== undefined) {
            await style();
        }
        const script = demoScripts["../../Demos/" + name + "/Demo.js"];
        if (script === undefined) {
            return;
        }
        const demo = await script();
        // already on another page
        if (this.signal.aborted) {
            return;
        }
        // vite.config.js makes every demo a function
        await demo.default();
    }

    // "on this page" from the h2s and h3s, the current section lights up while scrolling
    BuildToc() {
        const toc = this.page.querySelector(".docs-toc");
        const headings = this.page.querySelectorAll(".markdown h2, .markdown h3");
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

        this.observer = new IntersectionObserver((entries) => {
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
            this.observer.observe(heading);
        }
    }
}
