export type Route =

    | "dashboard"
    | "builder"
    | "recruit"
    | "market"
    | "farm"
    | "reports"
    | "settings";

export class Router {

    private static current: Route = "dashboard";

    public static navigate(route: Route): void {

        this.current = route;

        console.log(`📍 Router -> ${route}`);

    }

    public static currentRoute(): Route {

        return this.current;

    }

}