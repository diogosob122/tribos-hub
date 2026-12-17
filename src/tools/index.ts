import { ToolEngine } from "../core/ToolEngine";
import { ClandestineFarmTool } from "./clandestine-farm/ClandestineFarmTool";
import { AutoFarmTool } from "./AutoFarmTool";
import { BuilderTool } from "./BuilderTool";
import { RecruitTool } from "./RecruitTool";
import { ScavengeTool } from "./ScavengeTool";
import { AttackRenamerTool } from "./tactical/AttackRenamerTool";
import { CancelSnipeTool } from "./tactical/CancelSnipeTool";
import { SecurityAlertsTool } from "./SecurityAlertsTool";
import { PrecisionSchedulerTool } from "./tactical/PrecisionSchedulerTool";
import { FakesTool } from "./FakesTool";
import { MintCoinsTool } from "./MintCoinsTool";
import { MarketTool } from "./MarketTool";
import { ReportNotesTool } from "./ReportNotesTool";
import { QuickShortcutsTool } from "./QuickShortcutsTool";

/**
 * Regista todas as ferramentas modulares do Tribos Hub v3.0.
 * Para adicionar um novo script: criar ficheiro em src/tools/ e registar aqui.
 */
export function registerAllTools(): void {
    const tools = [
        // Início & Farm
        new ClandestineFarmTool(),
        new AutoFarmTool(),
        new BuilderTool(),
        new RecruitTool(),
        new ScavengeTool(),

        // Defesa
        new AttackRenamerTool(),
        new CancelSnipeTool(),
        new SecurityAlertsTool(),

        // Ataque & Tática
        new PrecisionSchedulerTool(),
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
