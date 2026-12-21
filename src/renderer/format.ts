/** 0..1 -> "42%" */
export function percent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/** 0..1 -> "4.2%" (one decimal, for per-process CPU) */
export function percentDecimal(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

/** Bytes -> "128 MB" */
export function megabytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(0)} MB`;
}

/** Seconds -> "1h 20m" / "12m" / "—" for 0, negative or non-finite values. */
export function duration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "—";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}
