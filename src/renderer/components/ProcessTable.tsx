import { useMemo, useState } from "react";
import { LuPower } from "react-icons/lu";
import type { ProcessInfo } from "../../../electron/processes";
import { megabytes, percentDecimal } from "../format";

const MAX_ROWS = 80;

export function ProcessTable({ processes }: { processes: ProcessInfo[] }) {
  const [ending, setEnding] = useState<number | null>(null);

  const rows = useMemo(
    () => [...processes].sort((a, b) => b.cpu - a.cpu || b.memory - a.memory).slice(0, MAX_ROWS),
    [processes],
  );

  async function end(processInfo: ProcessInfo): Promise<void> {
    if (!window.confirm(`End "${processInfo.name}" (PID ${processInfo.pid})?`)) return;
    setEnding(processInfo.pid);
    const ok = await window.api.killProcess(processInfo.pid);
    setEnding(null);
    if (!ok) {
      window.alert(`Could not end "${processInfo.name}". It may need administrator rights.`);
    }
  }

  if (rows.length === 0) return <p className="empty">Loading processes…</p>;

  return (
    <div className="scroll">
      <table className="process-table">
        <thead>
          <tr>
            <th>Process</th>
            <th className="num">PID</th>
            <th className="num">CPU</th>
            <th className="num">Memory</th>
            <th className="num" aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.pid}>
              <td className="name" title={row.name}>
                {row.name}
              </td>
              <td className="num">{row.pid}</td>
              <td className="num">{percentDecimal(row.cpu)}</td>
              <td className="num">{megabytes(row.memory)}</td>
              <td className="num">
                <button
                  type="button"
                  className="end"
                  disabled={ending === row.pid}
                  onClick={() => void end(row)}
                  aria-label={`End ${row.name}`}
                >
                  <LuPower size={11} />
                  {ending === row.pid ? "Ending…" : "End"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
