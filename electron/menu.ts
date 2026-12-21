import { app, Menu, type BrowserWindow, type MenuItemConstructorOptions } from "electron";
import { ipcSend, type View } from "./ipc";
import { POLL_INTERVALS } from "./systemResources";
import { isDevelopment } from "./util";

const views: View[] = ["CPU", "RAM", "STORAGE", "BATTERY", "PROCESSES"];

export type MenuOptions = {
  pollIntervalMs: number;
  onPollIntervalChange: (intervalMs: number) => void;
};

export function installMenu(mainWindow: BrowserWindow, options: MenuOptions): void {
  const appItems: MenuItemConstructorOptions[] = [{ label: "Quit", click: () => app.quit() }];
  if (isDevelopment()) {
    appItems.push({ label: "DevTools", click: () => mainWindow.webContents.openDevTools() });
  }

  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      { label: "App", submenu: appItems },
      {
        label: "View",
        submenu: views.map((view) => ({
          label: view,
          click: () => ipcSend("changeView", mainWindow.webContents, view),
        })),
      },
      {
        label: "Interval",
        submenu: POLL_INTERVALS.map((intervalMs) => ({
          label: `${intervalMs / 1000}s`,
          type: "radio" as const,
          checked: intervalMs === options.pollIntervalMs,
          click: () => options.onPollIntervalChange(intervalMs),
        })),
      },
    ]),
  );
}
