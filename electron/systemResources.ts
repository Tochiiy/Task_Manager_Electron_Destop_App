import fs from "node:fs";
import os from "node:os";
import type { BrowserWindow } from "electron";
import { ipcSend } from "./ipc";

export const POLL_INTERVALS = [1000, 2000, 5000] as const;

export type CpuUsage = {
  /** 0..1 average across all cores */
  total: number;
  /** 0..1 per core, same order as os.cpus() */
  cores: number[];
};

export type StorageUsage = {
  total: number;
  free: number;
  used: number;
  percentage: number;
};

export type NetworkInterface = {
  name: string;
  address: string;
  family: string;
  mac: string;
  cidr: string | null;
};

export type StaticData = {
  platform: string;
  arch: string;
  hostname: string;
  osType: string;
  osRelease: string;
  cpuModel: string;
  cpuCores: number;
  totalMemory: number;
};

export type Statistics = {
  cpuUsage: CpuUsage;
  ramUsage: number;
  storageData: StorageUsage;
  networkUsage: NetworkInterface[];
};

type CpuTimes = { idle: number; total: number };

function readCpuTimes(): CpuTimes[] {
  return os.cpus().map((cpu) => {
    const { user, nice, sys, idle, irq } = cpu.times;
    return { idle, total: user + nice + sys + idle + irq };
  });
}

export class SystemResources {
  private previousCpuTimes: CpuTimes[] | null = null;

  /** Diffs CPU tick counters since the previous call, so the first call returns zeros. */
  getCpuUsage(): CpuUsage {
    const current = readCpuTimes();
    const previous = this.previousCpuTimes;
    this.previousCpuTimes = current;
    if (!previous || previous.length !== current.length) {
      return { total: 0, cores: current.map(() => 0) };
    }
    const cores = current.map((times, i) => {
      const totalDelta = times.total - previous[i].total;
      const idleDelta = times.idle - previous[i].idle;
      return totalDelta > 0 ? Math.min(1, Math.max(0, 1 - idleDelta / totalDelta)) : 0;
    });
    const total = cores.length ? cores.reduce((sum, usage) => sum + usage, 0) / cores.length : 0;
    return { total, cores };
  }

  getRamUsage(): number {
    return 1 - os.freemem() / os.totalmem();
  }

  getTotalMemoryGB(): number {
    return Math.floor(os.totalmem() / 1_000_000_000);
  }

  getStaticData(): StaticData {
    const cpus = os.cpus();
    return {
      platform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
      osType: os.type(),
      osRelease: os.release(),
      cpuModel: cpus[0]?.model ?? "Unknown",
      cpuCores: cpus.length,
      totalMemory: this.getTotalMemoryGB(),
    };
  }

  getNetworkUsage(): NetworkInterface[] {
    return Object.entries(os.networkInterfaces()).flatMap(([name, entries]) =>
      (entries ?? [])
        .filter((entry) => !entry.internal)
        .map((entry) => ({
          name,
          address: entry.address,
          family: entry.family,
          mac: entry.mac,
          cidr: entry.cidr,
        })),
    );
  }

  getStorageUsage(): StorageUsage {
    // "C:" on its own is a relative path on Windows, so keep the trailing slash.
    const root = process.platform === "win32" ? `${process.env.SystemDrive ?? "C:"}\\` : "/";
    const stats = fs.statfsSync(root);
    const totalBytes = stats.blocks * stats.bsize;
    // bavail, not bfree: bfree includes blocks reserved for root.
    const freeBytes = stats.bavail * stats.bsize;
    const total = Math.floor(totalBytes / 1_000_000_000);
    const free = Math.floor(freeBytes / 1_000_000_000);
    return {
      total,
      free,
      used: total - free,
      percentage: Math.floor(((totalBytes - freeBytes) / totalBytes) * 100),
    };
  }
}

export const systemResources = new SystemResources();

/**
 * Pushes a snapshot to the window every `intervalMs`.
 * Ticks are skipped while the window is minimized or hidden, and the next
 * visible tick diffs CPU counters over the whole gap.
 */
export function startSysResourcePolling(mainWindow: BrowserWindow, intervalMs: number): () => void {
  // Prime the CPU counters so the first tick already has a delta to compare against.
  systemResources.getCpuUsage();

  const timer = setInterval(() => {
    if (mainWindow.isDestroyed() || mainWindow.isMinimized() || !mainWindow.isVisible()) return;
    ipcSend("statistics", mainWindow.webContents, {
      cpuUsage: systemResources.getCpuUsage(),
      ramUsage: systemResources.getRamUsage(),
      storageData: systemResources.getStorageUsage(),
      networkUsage: systemResources.getNetworkUsage(),
    } satisfies Statistics);
  }, intervalMs);

  return () => clearInterval(timer);
}
