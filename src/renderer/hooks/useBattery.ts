import { useEffect, useState } from "react";

export type BatteryState = {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  hasBattery: boolean;
};

// Chromium still ships the Battery Status API, but TypeScript's DOM lib dropped it.
type BatteryManagerLike = {
  level: number;
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  addEventListener(type: "levelchange" | "chargingchange", listener: () => void): void;
  removeEventListener(type: "levelchange" | "chargingchange", listener: () => void): void;
};

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManagerLike>;
};

/** Reads the Battery Status API from the renderer; no IPC involved. */
export function useBattery(): BatteryState {
  const [state, setState] = useState<BatteryState>({
    level: 1,
    charging: true,
    chargingTime: 0,
    dischargingTime: 0,
    hasBattery: false,
  });

  useEffect(() => {
    let manager: BatteryManagerLike | null = null;
    let cancelled = false;

    const update = (): void => {
      if (!manager || cancelled) return;
      setState({
        level: manager.level,
        charging: manager.charging,
        chargingTime: manager.chargingTime,
        dischargingTime: manager.dischargingTime,
        // shortcut: desktops with no battery report level 1 / charging / 0s to full;
        // a full laptop on AC can look the same. Replace with a main-process probe if it matters.
        hasBattery: !(manager.level === 1 && manager.charging && manager.chargingTime === 0),
      });
    };

    const getBattery = (navigator as NavigatorWithBattery).getBattery;
    if (getBattery) {
      void getBattery
        .call(navigator)
        .then((battery) => {
          if (cancelled) return;
          manager = battery;
          update();
          battery.addEventListener("levelchange", update);
          battery.addEventListener("chargingchange", update);
        })
        .catch(() => undefined);
    }

    return () => {
      cancelled = true;
      manager?.removeEventListener("levelchange", update);
      manager?.removeEventListener("chargingchange", update);
    };
  }, []);

  return state;
}
