import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Security rule for the finished app: only load files that come with the app.
// Only added in the build, because Vite needs to run its own scripts in dev mode.
const securityRule = {
    name: "add-security-rule",
    apply: "build",
    transformIndexHtml(html) {
        return html.replace(
            '<meta charset="UTF-8">',
            `<meta charset="UTF-8">\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:">`
        );
    },
};

export default defineConfig({
    plugins: [react(), securityRule],
    base: "./",
    server: {
        port: 5173,
        strictPort: true,
    },
    build: {
        outDir: "build",
    },
});
