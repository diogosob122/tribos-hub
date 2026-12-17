/**
 * Retorna a janela real da página (unsafeWindow quando o userscript corre
 * na sandbox do Tampermonkey via @grant GM_xmlhttpRequest, ou window em @grant none).
 */
export function getPageWindow(): Window {
    try {
        if (typeof unsafeWindow !== "undefined" && unsafeWindow) {
            return unsafeWindow;
        }
    } catch {
        // ignore
    }
    return window;
}
