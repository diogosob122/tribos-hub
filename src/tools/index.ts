import { ToolEngine } from "../core/ToolEngine";
import { AutoFarmTool } from "./AutoFarmTool";
import { BuilderTool } from "./BuilderTool";
import { RecruitTool } from "./RecruitTool";
import { ScavengeTool } from "./ScavengeTool";
import { AttackTaggerTool } from "./AttackTaggerTool";
import { SnipeCancelTool } from "./SnipeCancelTool";
import { SecurityAlertsTool } from "./SecurityAlertsTool";
import { ArrivalTimerTool } from "./ArrivalTimerTool";
import { FakesTool } from "./FakesTool";
import { MintCoinsTool } from "./MintCoinsTool";
import { MarketTool } from "./MarketTool";
import { ReportNotesTool } from "./ReportNotesTool";
import { QuickShortcutsTool } from "./QuickShortcutsTool";

/**
 * Regista todas as ferramentas do Tribos Hub.
 * Para adicionar um novo script no futuro:
 *   1. Cria um ficheiro em src/tools/MeuScriptTool.ts a implementar HubTool.
 *   2. Adiciona-o à lista abaixo.
 * Ele ganha automaticamente a sua própria aba na barra lateral, linha na Visão Geral e atalho na Dock Bar!
 */
export function registerAllTools(): void {
    const tools = [
        // Início do mundo
        new BuilderTool(),
        new AutoFarmTool(),
        new RecruitTool(),
        new ScavengeTool(),

        // Defesa
        new AttackTaggerTool(),
        new SnipeCancelTool(),
        new SecurityAlertsTool(),

        // Ataque
        new ArrivalTimerTool(),
        new FakesTool(),

        // Recursos & Gestão
        new MintCoinsTool(),
        new MarketTool(),

        // Utilidades
        new ReportNotesTool(),
        new QuickShortcutsTool()
    ];

    for (const tool of tools) {
        ToolEngine.register(tool);
    }
}
