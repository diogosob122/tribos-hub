import { GameDetector } from "./modules/Game";

const detector = new GameDetector();

const game = detector.detect();

console.clear();

console.log("════════════════════════════");
console.log("      TRIBOS HUB");
console.log("════════════════════════════");

console.table(game);