export class Kernel {

    private static started = false;

    public static boot(): void {

        if (this.started) {
            return;
        }

        this.started = true;

        console.log("🚀 THCore Kernel iniciado.");

    }

}