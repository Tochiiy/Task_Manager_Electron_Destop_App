import type { CSSProperties } from "react";
import type { View } from "../../../electron/ipc";
import { COLORS, VIEW_ICONS, VIEW_LABELS } from "../constants";
import { Sparkline } from "./Sparkline";

type MetricCardProps = {
  view: View;
  value: string;
  meta: string;
  data: number[];
  active: boolean;
  onSelect: () => void;
};

export function MetricCard({ view, value, meta, data, active, onSelect }: MetricCardProps) {
  const Icon = VIEW_ICONS[view];
  const color = COLORS[view];

  return (
    <button
      type="button"
      className="card"
      aria-pressed={active}
      style={{ "--accent": color } as CSSProperties}
      onClick={onSelect}
    >
      <div className="card-top">
        <span className="card-label">
          <span className="card-icon">
            <Icon size={13} />
          </span>
          {VIEW_LABELS[view]}
        </span>
        <span className="card-value">{value}</span>
      </div>
      <div className="card-meta" title={meta}>
        {meta}
      </div>
      {data.length > 1 && <Sparkline values={data} color={color} />}
    </button>
  );
}
