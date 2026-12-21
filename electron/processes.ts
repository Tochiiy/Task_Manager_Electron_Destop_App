import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";

const execFileAsync = promisify(execFile);

export type ProcessInfo = {
  pid: number;
  name: string;
  /** 0..1 share of total CPU capacity (all cores) */
  cpu: number;
  /** working set in bytes */
  memory: number;
};

type CpuMark = { cpuSeconds: number; at: number };

/** Last seen CPU seconds per PID, so the next snapshot can diff them into a percentage. */
const previousCpu = new Map<number, CpuMark>();

// shortcut: Windows only; posix/ps listing can be added when the app ships on macOS/Linux.
// PowerShell prints UTF-8 so non-ASCII process names survive the pipe.
const LIST_SCRIPT = [
  "[Console]::OutputEncoding = [System.Text.Encoding]::UTF8;",
  "Get-Process | Select-Object Id, ProcessName, CPU, WorkingSet64 | ConvertTo-Json -Compress",
].join(" ");

type RawProcess = {
  Id: number;
  ProcessName: string;
  CPU: number | null;
  WorkingSet64: number | null;
};

let inFlight: Promise<ProcessInfo[]> | null = null;

/** Coalesces overlapping calls: PowerShell takes ~1s, so a 1s poller would otherwise stack spawns. */
export function getProcesses(): Promise<ProcessInfo[]> {
  inFlight ??= collectProcesses().finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function collectProcesses(): Promise<ProcessInfo[]> {
  if (process.platform !== "win32") return [];

  const { stdout } = await execFileAsync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", LIST_SCRIPT],
    { timeout: 10_000, maxBuffer: 8 * 1024 * 1024 },
  );
  const parsed = JSON.parse(stdout.trim()) as RawProcess | RawProcess[];
  const rows = Array.isArray(parsed) ? parsed : [parsed];

  const now = Date.now();
  const cores = os.cpus().length || 1;
  const alive = new Set<number>();

  const result = rows.map((row) => {
    alive.add(row.Id);
    const cpuSeconds = row.CPU ?? 0;
    const previous = previousCpu.get(row.Id);
    previousCpu.set(row.Id, { cpuSeconds, at: now });

    const elapsed = previous ? (now - previous.at) / 1000 : 0;
    const delta = previous ? cpuSeconds - previous.cpuSeconds : 0;
    // A negative delta means the PID was reused by a new process.
    const cpu = elapsed > 0 && delta > 0 ? Math.min(1, delta / (elapsed * cores)) : 0;

    return { pid: row.Id, name: row.ProcessName, cpu, memory: row.WorkingSet64 ?? 0 };
  });

  // Forget exited processes so the map doesn't grow forever.
  for (const pid of previousCpu.keys()) {
    if (!alive.has(pid)) previousCpu.delete(pid);
  }

  return result;
}

export async function killProcess(pid: number): Promise<boolean> {
  // Trust boundary: only real, positive PIDs, and never our own main process.
  if (!Number.isInteger(pid) || pid <= 0 || pid === process.pid) return false;
  if (process.platform !== "win32") return false;

  try {
    await execFileAsync("taskkill", ["/PID", String(pid), "/F"], { timeout: 10_000 });
    return true;
  } catch {
    return false;
  }
}
