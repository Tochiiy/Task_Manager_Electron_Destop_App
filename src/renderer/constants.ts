import type { IconType } from "react-icons";
import { LuActivity, LuBattery, LuCpu, LuHardDrive, LuMemoryStick } from "react-icons/lu";
import type { View } from "../../electron/ipc";

/** How many 1s snapshots the charts keep. */
export const HISTORY_POINTS = 60;

export const COLORS: Record<View, string> = {
  CPU: "var(--color-cpu)",
  RAM: "var(--color-ram)",
  STORAGE: "var(--color-storage)",
  BATTERY: "var(--color-battery)",
  PROCESSES: "var(--color-processes)",
};

export const VIEW_LABELS: Record<View, string> = {
  CPU: "CPU",
  RAM: "Memory",
  STORAGE: "Storage",
  BATTERY: "Battery",
  PROCESSES: "Processes",
};

export const VIEW_ICONS: Record<View, IconType> = {
  CPU: LuCpu,
  RAM: LuMemoryStick,
  STORAGE: LuHardDrive,
  BATTERY: LuBattery,
  PROCESSES: LuActivity,
};
