type SparklineProps = {
  /** 0..1 values, oldest first */
  values: number[];
  color: string;
};

const WIDTH = 200;
const HEIGHT = 34;

export function Sparkline({ values, color }: SparklineProps) {
  const points = values.slice(-40);
  if (points.length < 2) return <svg className="sparkline" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} />;

  const step = (WIDTH - 4) / (points.length - 1);
  const coords = points.map((value, i) => {
    const clamped = Math.min(1, Math.max(0, value));
    return `${(2 + i * step).toFixed(1)},${(HEIGHT - 2 - clamped * (HEIGHT - 4)).toFixed(1)}`;
  });
  const line = coords.join(" ");
  const area = `2,${HEIGHT} ${line} ${(2 + (points.length - 1) * step).toFixed(1)},${HEIGHT}`;

  return (
    <svg className="sparkline" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none">
      <polygon points={area} fill={color} fillOpacity={0.14} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
