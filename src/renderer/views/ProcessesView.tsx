import type { ProcessInfo } from "../../../electron/processes";
import { Panel } from "../components/Panel";
import { ProcessTable } from "../components/ProcessTable";
import { COLORS, VIEW_ICONS, VIEW_LABELS } from "../constants";

export function ProcessesView({ processes }: { processes: ProcessInfo[] }) {
  return (
    <Panel
      icon={VIEW_ICONS.PROCESSES}
      title={VIEW_LABELS.PROCESSES}
      value={String(processes.length)}
      meta="running processes"
      color={COLORS.PROCESSES}
    >
      <ProcessTable processes={processes} />
    </Panel>
  );
}
