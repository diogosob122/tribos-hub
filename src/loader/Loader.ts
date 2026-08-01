export class Loader {

    public start(): void {

        console.clear();

        console.log("═══════════════════════════════════════");
        console.log("           TRIBOS HUB");
        console.log("═══════════════════════════════════════");

        if (!window.location.hostname.includes("tribalwars")) {
            console.warn("❌ Tribal Wars não detetado.");
            return;
        }

        console.log("✔ Tribal Wars detetado.");
        console.log("Inicializando HUB...");
    }

}