import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

export default defineConfig({
    plugins: [
        monkey({
            entry: "src/main.ts",
            userscript: {
                name: "TRIBOS HUB v2",
                namespace: "tribos-hub",
                version: "2.0.0",
                description: "Hub moderno, modular e minimalista para Tribal Wars com aba dedicada para cada ferramenta",
                author: "Diogo Sobral",
                match: [
                    "https://*.tribalwars.com/*",
                    "https://*.tribalwars.com.pt/*",
                    "https://*.tribalwars.net/*",
                    "https://*.tribalwars.com.br/*",
                    "https://*.tribalwars.co.uk/*",
                    "https://*.tribalwars.us/*"
                ]
            }
        })
    ]
});
