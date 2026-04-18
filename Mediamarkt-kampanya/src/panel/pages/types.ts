import type { PANEL_COMMANDS } from "@/contracts/workflow";

export interface PanelPageProps {
  onRun: (
    commandType: (typeof PANEL_COMMANDS)[number],
    message?: string,
  ) => void;
  isPending: boolean;
}

export interface PanelPageDefinition {
  id: string;
  title: string;
  description: string;
  component: (props: PanelPageProps) => React.ReactNode;
}
