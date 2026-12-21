import { BatteryPanel } from "../components/BatteryPanel";
import { Panel } from "../components/Panel";
import { COLORS, VIEW_ICONS, VIEW_LABELS } from "../constants";
import { percent } from "../format";
import type { BatteryState } from "../hooks/useBattery";

export function BatteryView({ battery }: { battery: BatteryState }) {
  const value = battery.hasBattery ? percent(battery.level) : "—";
  const meta = battery.hasBattery ? (battery.charging ? "Charging" : "On battery") : "No battery detected";

  return (
    <Panel
      icon={VIEW_ICONS.BATTERY}
      title={VIEW_LABELS.BATTERY}
      value={value}
      meta={meta}
      color={COLORS.BATTERY}
    >
      <BatteryPanel battery={battery} />
    </Panel>
  );
}
