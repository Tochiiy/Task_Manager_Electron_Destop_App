import { useEffect, useState } from "react";
import type { Statistics } from "../../../electron/systemResources";

/** Rolling window of the latest snapshots, oldest first. */
export function useStatistics(count: number): Statistics[] {
  const [history, setHistory] = useState<Statistics[]>([]);

  useEffect(
    () =>
      window.api.subscribeStatistics((snapshot) =>
        setHistory((previous) => [...previous, snapshot].slice(-count)),
      ),
    [count],
  );

  return history;
}
