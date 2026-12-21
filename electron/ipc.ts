import { ipcMain, type IpcMainInvokeEvent, type WebContents, type WebFrameMain } from "electron";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ProcessInfo } from "./processes";
import type { StaticData, Statistics } from "./systemResources";

export type View = "CPU" | "RAM" | "STORAGE" | "BATTERY" | "PROCESSES";

export type WindowAction = "MINIMIZE" | "MAXIMIZE" | "CLOSE";

/** main -> renderer pushes */
export type PushContract = {
  statistics: Statistics;
  changeView: View;
};

/** renderer -> main request/response */
export type InvokeContract = {
  getStaticData: { request: void; response: StaticData };
  getProcesses: { request: void; response: ProcessInfo[] };
  killProcess: { request: number; response: boolean };
  windowAction: { request: WindowAction; response: void };
};

/** Only our own renderer may use the IPC surface. */
function isTrustedFrame(frame: WebFrameMain | null): boolean {
  try {
    const url = frame?.url;
    if (!url) return false;
    const devUrl = process.env.ELECTRON_RENDERER_URL;
    if (devUrl) return new URL(url).origin === new URL(devUrl).origin;
    return url === pathToFileURL(path.join(__dirname, "../renderer/index.html")).toString();
  } catch {
    return false;
  }
}

export function ipcHandle<Key extends keyof InvokeContract>(
  key: Key,
  handler: (
    request: InvokeContract[Key]["request"],
    event: IpcMainInvokeEvent,
  ) => InvokeContract[Key]["response"] | Promise<InvokeContract[Key]["response"]>,
): void {
  ipcMain.handle(key, (event, request) => {
    if (!isTrustedFrame(event.senderFrame)) {
      throw new Error(`Blocked IPC request "${key}" from an untrusted frame`);
    }
    return handler(request, event);
  });
}

export function ipcSend<Key extends keyof PushContract>(
  key: Key,
  target: WebContents,
  payload: PushContract[Key],
): void {
  if (!target.isDestroyed()) target.send(key, payload);
}
