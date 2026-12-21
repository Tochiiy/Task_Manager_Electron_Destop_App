import { app, BrowserWindow } from "electron";
import path from "node:path";
import { isDevelopment } from "./util";
import { ipcHandle } from "./ipc";
import { installMenu } from "./menu";
import { getProcesses, killProcess } from "./processes";
import { installTray } from "./tray";
import appLogo from "../src/renderer/assets/logo/AppLgo.png?asset";
import { POLL_INTERVALS, startSysResourcePolling, systemResources } from "./systemResources";

let pollIntervalMs: number = POLL_INTERVALS[0];
let stopPolling: (() => void) | null = null;

function applyPollInterval(window: BrowserWindow, intervalMs: number): void {
  pollIntervalMs = intervalMs;
  // Window closed (macOS) but menu still clickable: remember the choice only.
  if (window.isDestroyed()) return;

  stopPolling?.();
  stopPolling = startSysResourcePolling(window, intervalMs);
  // Rebuild the menu so the radio check mark follows the choice.
  installMenu(window, {
    pollIntervalMs,
    onPollIntervalChange: (next) => applyPollInterval(window, next),
  });
}

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1100,
    height: 720,
    minWidth: 800,
    minHeight: 560,
    title: "Task Manager",
    icon: appLogo,
    // Custom titlebar: the renderer draws the window controls.
    frame: false,
    backgroundColor: "#0a0c11",
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // electron-vite sets ELECTRON_RENDERER_URL while the dev server runs.
  if (isDevelopment() && process.env.ELECTRON_RENDERER_URL) {
    window.webContents.openDevTools();
    void window.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void window.loadFile(path.join(__dirname, "../renderer/index.html"));
  }

  applyPollInterval(window, pollIntervalMs);

  window.on("closed", () => {
    stopPolling?.();
    stopPolling = null;
  });
}

function showMainWindow(): void {
  const window = BrowserWindow.getAllWindows()[0];
  if (!window) {
    createWindow();
    return;
  }
  if (window.isMinimized()) window.restore();
  window.show();
  window.focus();
  app.dock?.show();
}

void app.whenReady().then(() => {
  ipcHandle("getStaticData", () => systemResources.getStaticData());
  ipcHandle("getProcesses", () => getProcesses());
  ipcHandle("killProcess", (pid) => killProcess(pid));
  ipcHandle("windowAction", (action, event) => {
    const window = BrowserWindow.fromWebContents(event.sender);
    if (!window) return;
    if (action === "MINIMIZE") window.minimize();
    if (action === "MAXIMIZE") {
      if (window.isMaximized()) window.unmaximize();
      else window.maximize();
    }
    if (action === "CLOSE") window.close();
  });
  createWindow();
  installTray(showMainWindow);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
