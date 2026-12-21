import { contextBridge, ipcRenderer } from "electron";
import type { IpcRendererEvent } from "electron";
import type { InvokeContract, PushContract, WindowAction } from "./ipc";

function subscribe<Key extends keyof PushContract>(
  channel: Key,
  callback: (payload: PushContract[Key]) => void,
): () => void {
  const listener = (_event: IpcRendererEvent, payload: PushContract[Key]) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

const api = {
  subscribeStatistics: (callback: (payload: PushContract["statistics"]) => void) =>
    subscribe("statistics", callback),
  subscribeChangeView: (callback: (payload: PushContract["changeView"]) => void) =>
    subscribe("changeView", callback),
  getStaticData: (): Promise<InvokeContract["getStaticData"]["response"]> =>
    ipcRenderer.invoke("getStaticData"),
  getProcesses: (): Promise<InvokeContract["getProcesses"]["response"]> =>
    ipcRenderer.invoke("getProcesses"),
  killProcess: (pid: number): Promise<InvokeContract["killProcess"]["response"]> =>
    ipcRenderer.invoke("killProcess", pid),
  windowAction: (action: WindowAction): Promise<InvokeContract["windowAction"]["response"]> =>
    ipcRenderer.invoke("windowAction", action),
};

contextBridge.exposeInMainWorld("api", api);

export type Api = typeof api;
