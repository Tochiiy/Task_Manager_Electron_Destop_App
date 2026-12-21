type MetricChartProps = {
  /** 0..1 values, oldest first */
  values: number[];
  color: string;
};

const WIDTH = 1000;
const HEIGHT = 300;
const PAD = 12;
const GRID = [0, 0.25, 0.5, 0.75, 1];

export function MetricChart({ values, color }: MetricChartProps) {
  const points = values.slice(-60);
  const step = points.length > 1 ? (WIDTH - PAD * 2) / (points.length - 1) : 0;
  const coords = points.map((value, i) => {
    const clamped = Math.min(1, Math.max(0, value));
    return {
      x: PAD + i * step,
      y: HEIGHT - PAD - clamped * (HEIGHT - PAD * 2),
    };
  });

  const line = coords.map(({ x, y }, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const first = coords[0];
  const last = coords[coords.length - 1];
  const area = first && last ? `${line} L${last.x.toFixed(1)},${HEIGHT - PAD} L${first.x.toFixed(1)},${HEIGHT - PAD} Z` : "";
  const gradientId = `chart-${color.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <svg className="chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.32} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>

      {GRID.map((fraction) => {
        const y = HEIGHT - PAD - fraction * (HEIGHT - PAD * 2);
        return (
          <line
            key={fraction}
            x1={PAD}
            x2={WIDTH - PAD}
            y1={y}
            y2={y}
            className="chart-grid"
            strokeDasharray="4 6"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}

      {area && <path d={area} fill={`url(#${gradientId})`} />}
      {line && (
        <path
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
      {last && <circle cx={last.x} cy={last.y} r={4} fill={color} vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}
