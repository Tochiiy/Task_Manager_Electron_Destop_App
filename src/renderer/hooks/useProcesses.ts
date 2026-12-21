import { useEffect, useState } from "react";
import type { ProcessInfo } from "../../../electron/processes";

/**
 * Polls the process list only while `active` is true.
 * PowerShell takes ~1s per call, so the default 2.5s interval is deliberate.
 */
export function useProcesses(active: boolean, intervalMs = 2500): ProcessInfo[] {
  const [processes, setProcesses] = useState<ProcessInfo[]>([]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    const load = (): void => {
      void window.api.getProcesses().then((list) => {
        if (!cancelled) setProcesses(list);
      });
    };

    load();
    const timer = setInterval(load, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [active, intervalMs]);

  return processes;
}
