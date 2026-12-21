import { LuBattery, LuPlug, LuTimer } from "react-icons/lu";
import { duration } from "../format";
import type { BatteryState } from "../hooks/useBattery";

export function BatteryPanel({ battery }: { battery: BatteryState }) {
  if (!battery.hasBattery) return <p className="empty">No battery detected on this device.</p>;

  const color = battery.charging ? "var(--color-storage)" : "var(--color-battery)";
  const levelPercent = `${battery.level * 100}%`;

  return (
    <div className="battery">
      <div
        className="bar"
        role="meter"
        aria-label="Battery level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(battery.level * 100)}
      >
        <div style={{ width: levelPercent, background: color }} />
      </div>
      <dl className="stats">
        <div>
          <dt>{battery.charging ? <LuPlug size={12} /> : <LuBattery size={12} />} Status</dt>
          <dd>{battery.charging ? "Charging" : "Discharging"}</dd>
        </div>
        <div>
          <dt>
            <LuTimer size={12} />
            {battery.charging ? "Full in" : "Remaining"}
          </dt>
          <dd>{duration(battery.charging ? battery.chargingTime : battery.dischargingTime)}</dd>
        </div>
        <div>
          <dt>{battery.charging ? <LuPlug size={12} /> : <LuBattery size={12} />} Power source</dt>
          <dd>{battery.charging ? "AC adapter" : "Battery"}</dd>
        </div>
      </dl>
    </div>
  );
}
