import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

export default defineConfig({
    plugins: [
        monkey({
            entry: "src/main.ts",
            userscript: {
                name: "TRIBOS HUB",
                namespace: "tribos-hub",
                version: "3.0.0",
                description: "Hub profissional modular para Tribal Wars (AS Clandestino, Analytics, Renomeador, Cancel-Snipe e Precisão ao ms)",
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
