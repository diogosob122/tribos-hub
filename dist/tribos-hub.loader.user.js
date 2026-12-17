// ==UserScript==
// @name         TRIBOS HUB
// @namespace    tribos-hub
// @version      3.0.0
// @description  Carregador leve do Tribos Hub com atualização automática via GitHub/jsDelivr
// @author       Diogo Sobral
// @match        https://*.tribalwars.com/*
// @match        https://*.tribalwars.com.pt/*
// @match        https://*.tribalwars.net/*
// @match        https://*.tribalwars.com.br/*
// @match        https://*.tribalwars.co.uk/*
// @match        https://*.tribalwars.us/*
// @grant        GM_xmlhttpRequest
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

    function runBundle(src) {
        try { (0, eval)(src); } catch (e) { console.error("[TRIBOS HUB Loader] Erro ao executar bundle:", e); }
    }

    function fetchSource(index) {
        if (index >= SOURCES.length) {
            const cached = localStorage.getItem(CACHE_KEY);
            if (cached) { console.warn("[TRIBOS HUB Loader] A usar cópia em cache local."); runBundle(cached); }
            else { console.error("[TRIBOS HUB Loader] Não foi possível carregar o script remoto."); }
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
                    fetchSource(index + 1);
                }
            },
            onerror: () => fetchSource(index + 1),
            ontimeout: () => fetchSource(index + 1)
        });
    }

    fetchSource(0);
})();
