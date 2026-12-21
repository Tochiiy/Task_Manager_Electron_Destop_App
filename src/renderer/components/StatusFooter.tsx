import { LuClock, LuMonitor, LuWifi } from "react-icons/lu";
import type { StaticData, Statistics } from "../../../electron/systemResources";

type StatusFooterProps = {
  staticData: StaticData | null;
  latest: Statistics | undefined;
};

export function StatusFooter({ staticData, latest }: StatusFooterProps) {
  return (
    <div className="footer">
      {staticData && (
        <span>
          <LuMonitor size={12} />
          {staticData.platform} · {staticData.arch}
        </span>
      )}
      {latest && (
        <span>
          <LuWifi size={12} />
          {latest.networkUsage.length} network interfaces
        </span>
      )}
      <span>
        <LuClock size={12} />
        last 60 seconds
      </span>
    </div>
  );
}
