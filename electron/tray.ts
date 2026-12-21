import { app, Menu, Tray, nativeImage } from "electron";
import trayIconSource from "../src/renderer/assets/trayIcon/TrayIcon.png?asset";

let tray: Tray | null = null;

export function installTray(showWindow: () => void): void {
  if (tray) return;

  // The source art is 1024px; the tray wants 16px.
  const icon = nativeImage.createFromPath(trayIconSource).resize({ width: 16, height: 16, quality: "best" });
  if (process.platform === "darwin") icon.setTemplateImage(true);

  tray = new Tray(icon);
  tray.setToolTip("Task Manager");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Show", click: () => showWindow() },
      { type: "separator" },
      { label: "Quit", click: () => app.quit() },
    ]),
  );
  tray.on("click", () => showWindow());
}
