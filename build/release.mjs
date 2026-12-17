import fs from "node:fs";
import path from "node:path";
import JavaScriptObfuscator from "javascript-obfuscator";

const REPO_SLUG = "diogosob122/tribos-hub";
const BRANCH = "main";
const VERSION = "3.0.0";

const distDir = path.resolve("dist");
const inputPath = path.join(distDir, "tribos-hub.user.js");
const rawBundlePath = path.join(distDir, "tribos-hub.bundle.js");
const protectedBundlePath = path.join(distDir, "tribos-hub.protected.bundle.js");
const protectedUserscriptPath = path.join(distDir, "tribos-hub.protected.user.js");
const loaderPath = path.join(distDir, "tribos-hub.loader.user.js");

if (!fs.existsSync(inputPath)) {
    console.error("Erro: dist/tribos-hub.user.js não encontrado. Corre `npm run build` primeiro.");
    process.exit(1);
}

const raw = fs.readFileSync(inputPath, "utf8");
const headerEndToken = "// ==/UserScript==";
const headerEndIdx = raw.indexOf(headerEndToken);

if (headerEndIdx === -1) {
    console.error("Erro: cabeçalho // ==UserScript== não encontrado.");
    process.exit(1);
}

const splitPos = headerEndIdx + headerEndToken.length;
const header = raw.slice(0, splitPos);
const code = raw.slice(splitPos).trim();

// 1. Bundle limpo (sem cabeçalho UserScript) para hospedar via CDN/GitHub
fs.writeFileSync(rawBundlePath, `${code}\n`, "utf8");

// 2. Bundle protegido/ofuscado
const obfuscated = JavaScriptObfuscator.obfuscate(code, {
    compact: true,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    identifierNamesGenerator: "hexadecimal",
    renameGlobals: false,
    rotateStringArray: true,
    selfDefending: false,
    shuffleStringArray: true,
    simplify: true,
    splitStrings: true,
    splitStringsChunkLength: 10,
    stringArray: true,
    stringArrayEncoding: ["base64"],
    stringArrayIndexShift: true,
    stringArrayThreshold: 0.75,
    unicodeEscapeSequence: false
}).getObfuscatedCode();

fs.writeFileSync(protectedBundlePath, `${obfuscated}\n`, "utf8");
fs.writeFileSync(protectedUserscriptPath, `${header}\n\n${obfuscated}\n`, "utf8");

// 3. Loader ultracurto (~35 linhas) para colar no Tampermonkey
const loaderSource = `// ==UserScript==
// @name         TRIBOS HUB
// @namespace    tribos-hub
// @version      ${VERSION}
// @description  Carregador leve do Tribos Hub com atualização automática via GitHub/jsDelivr
// @author       Diogo Sobral
// @updateURL    https://raw.githubusercontent.com/${REPO_SLUG}/${BRANCH}/dist/tribos-hub.loader.user.js
// @downloadURL  https://raw.githubusercontent.com/${REPO_SLUG}/${BRANCH}/dist/tribos-hub.loader.user.js
// @match        https://*.tribalwars.com/*
// @match        https://*.tribalwars.com.pt/*
// @match        https://*.tribalwars.net/*
// @match        https://*.tribalwars.com.br/*
// @match        https://*.tribalwars.co.uk/*
// @match        https://*.tribalwars.us/*
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      cdn.jsdelivr.net
// @connect      raw.githubusercontent.com
// @run-at       document-idle
// ==/UserScript==

(function () {
    "use strict";
    const CACHE_KEY = "tribos-hub:loader-cache:v3";
    const SOURCES = [
        "https://cdn.jsdelivr.net/gh/${REPO_SLUG}@${BRANCH}/dist/tribos-hub.protected.bundle.js?t=" + Math.floor(Date.now() / 300000),
        "https://raw.githubusercontent.com/${REPO_SLUG}/${BRANCH}/dist/tribos-hub.protected.bundle.js?t=" + Math.floor(Date.now() / 300000)
    ];

    function showError(msg) {
        console.error("[TRIBOS HUB]", msg);
        if (!document.body) return;
        const box = document.createElement("div");
        box.style.cssText = "position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:999999;background:#991b1b;color:#fff;padding:8px 14px;border-radius:10px;font:600 12px/1.4 sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.5);";
        box.textContent = "TRIBOS HUB: " + msg;
        document.body.appendChild(box);
    }

    function runBundle(src) {
        try { (0, eval)(src); } catch (e) { showError("Erro ao executar bundle (" + e.message + ")"); }
    }

    function fetchSource(index, lastStatus) {
        if (index >= SOURCES.length) {
            const cached = localStorage.getItem(CACHE_KEY);
            if (cached) { console.warn("[TRIBOS HUB] A usar cópia em cache local."); runBundle(cached); }
            else { showError("Falha ao transferir bundle (" + (lastStatus || "sem rede/repo privado") + "). Faz build + git push ou instala tribos-hub.protected.user.js."); }
            return;
        }
        GM_xmlhttpRequest({
            method: "GET",
            url: SOURCES[index],
            timeout: 12000,
            onload: (res) => {
                if (res.status >= 200 && res.status < 300 && res.responseText && res.responseText.length > 500) {
                    try { localStorage.setItem(CACHE_KEY, res.responseText); } catch {}
                    runBundle(res.responseText);
                } else {
                    fetchSource(index + 1, "HTTP " + res.status);
                }
            },
            onerror: () => fetchSource(index + 1, "erro de rede"),
            ontimeout: () => fetchSource(index + 1, "timeout")
        });
    }

    fetchSource(0, "");
})();
`;

fs.writeFileSync(loaderPath, loaderSource, "utf8");

const kb = (p) => (fs.statSync(p).size / 1024).toFixed(1);
console.log(`✓ Release v${VERSION} gerada:`);
console.log(`  • dist/tribos-hub.bundle.js            (${kb(rawBundlePath)} kB)`);
console.log(`  • dist/tribos-hub.protected.bundle.js  (${kb(protectedBundlePath)} kB)`);
console.log(`  • dist/tribos-hub.protected.user.js    (${kb(protectedUserscriptPath)} kB)`);
console.log(`  • dist/tribos-hub.loader.user.js       (${kb(loaderPath)} kB — ~45 linhas!)`);
