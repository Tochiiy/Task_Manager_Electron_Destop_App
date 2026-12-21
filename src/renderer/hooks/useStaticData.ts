import { useEffect, useState } from "react";
import type { StaticData } from "../../../electron/systemResources";

/** Fetches the machine info once on mount. */
export function useStaticData(): StaticData | null {
  const [staticData, setStaticData] = useState<StaticData | null>(null);

  useEffect(() => {
    let cancelled = false;
    void window.api.getStaticData().then((data) => {
      if (!cancelled) setStaticData(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return staticData;
}
