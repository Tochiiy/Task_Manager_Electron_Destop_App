import { MetricChart } from "../components/MetricChart";
import { Panel } from "../components/Panel";
import { COLORS, VIEW_ICONS, VIEW_LABELS } from "../constants";

type MetricViewProps = {
  view: "CPU" | "RAM" | "STORAGE";
  value: string;
  meta: string;
  series: number[];
  ready: boolean;
};

export function MetricView({ view, value, meta, series, ready }: MetricViewProps) {
  return (
    <Panel
      icon={VIEW_ICONS[view]}
      title={VIEW_LABELS[view]}
      value={value}
      meta={meta}
      color={COLORS[view]}
    >
      {ready ? (
        <MetricChart values={series} color={COLORS[view]} />
      ) : (
        <p className="empty">Collecting samples…</p>
      )}
    </Panel>
  );
}
