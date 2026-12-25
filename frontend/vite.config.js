import { tirian } from "tirian/vite";

// browsers only run a file once, so every demo becomes a function Document.js can call on each visit.
// the files stay normal scripts, they're shown on the page as they are
function demosPlugin() {
    return {
        name: "docs:demos",
        transform(code, id) {
            if (!/\/src\/Demos\/\w+\/Demo\.js$/.test(id)) {
                return;
            }

            const imports = /^import\s[^;]*;$/gm;
            const lines = code.match(imports) ?? [];
            return {
                code: lines.join("\n") + "\nexport default async function () {\n" + code.replace(imports, "") + "\n}\n",
                map: null,
            };
        }
    };
}

export default tirian({
    plugins: [demosPlugin()],
});
