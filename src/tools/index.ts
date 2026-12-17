import { ToolEngine } from "../core/ToolEngine";
import { ClandestineFarmTool } from "./clandestine-farm/ClandestineFarmTool";
import { AutoFarmTool } from "./AutoFarmTool";
import { BuilderTool } from "./BuilderTool";
import { RecruitTool } from "./RecruitTool";
import { ScavengeTool } from "./ScavengeTool";
import { AttackRenamerTool } from "./tactical/AttackRenamerTool";
import { TroopDodgeTool } from "./tactical/TroopDodgeTool";
import { CancelSnipeTool } from "./tactical/CancelSnipeTool";
import { SupportSnipeTool } from "./tactical/SupportSnipeTool";
import { BacktimeDodgeTool } from "./tactical/BacktimeDodgeTool";
import { MassSupportRulesTool } from "./tactical/MassSupportRulesTool";
import { SecurityAlertsTool } from "./SecurityAlertsTool";
import { PrecisionSchedulerTool } from "./tactical/PrecisionSchedulerTool";
import { FarmPlayersTool } from "./FarmPlayersTool";
import { FakesTool } from "./FakesTool";
import { MintCoinsTool } from "./MintCoinsTool";
import { ResourceBalancerTool } from "./ResourceBalancerTool";
import { PremiumExchangeTool } from "./PremiumExchangeTool";
import { MarketTool } from "./MarketTool";
import { ReportNotesTool } from "./ReportNotesTool";
import { QuickShortcutsTool } from "./QuickShortcutsTool";

/**
 * Regista todas as ferramentas modulares do Tribos Hub.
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

        // Suíte de Defesa Especializada
        new AttackRenamerTool(),
        new TroopDodgeTool(),
        new CancelSnipeTool(),
        new SupportSnipeTool(),
        new BacktimeDodgeTool(),
        new MassSupportRulesTool(),
        new SecurityAlertsTool(),

        // Ataque & Tática
        new PrecisionSchedulerTool(),
        new FarmPlayersTool(),
        new FakesTool(),

        // Recursos & Gestão
        new MintCoinsTool(),
        new ResourceBalancerTool(),
        new PremiumExchangeTool(),
        new MarketTool(),

        // Utilidades
        new ReportNotesTool(),
        new QuickShortcutsTool()
    ];

    for (const tool of tools) {
        ToolEngine.register(tool);
    }
}
