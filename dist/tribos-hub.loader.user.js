// ==UserScript==
// @name         TRIBOS HUB
// @namespace    tribos-hub
// @version      3.0.0
// @description  Carregador leve do Tribos Hub com atualização automática via GitHub/jsDelivr
// @author       Diogo Sobral
// @updateURL    https://raw.githubusercontent.com/diogosob122/tribos-hub/main/dist/tribos-hub.loader.user.js
// @downloadURL  https://raw.githubusercontent.com/diogosob122/tribos-hub/main/dist/tribos-hub.loader.user.js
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
        "https://cdn.jsdelivr.net/gh/diogosob122/tribos-hub@main/dist/tribos-hub.protected.bundle.js?t=" + Math.floor(Date.now() / 300000),
        "https://raw.githubusercontent.com/diogosob122/tribos-hub/main/dist/tribos-hub.protected.bundle.js?t=" + Math.floor(Date.now() / 300000)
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
