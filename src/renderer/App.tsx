import { useEffect, useMemo, useState } from "react";
import type { View } from "../../electron/ipc";
import { MetricCard } from "./components/MetricCard";
import { StatusFooter } from "./components/StatusFooter";
import { Titlebar } from "./components/Titlebar";
import { HISTORY_POINTS } from "./constants";
import { percent } from "./format";
import { useBattery } from "./hooks/useBattery";
import { useProcesses } from "./hooks/useProcesses";
import { useStaticData } from "./hooks/useStaticData";
import { useStatistics } from "./hooks/useStatistics";
import { BatteryView } from "./views/BatteryView";
import { MetricView } from "./views/MetricView";
import { ProcessesView } from "./views/ProcessesView";

export default function App() {
  const staticData = useStaticData();
  const history = useStatistics(HISTORY_POINTS);
  const [view, setView] = useState<View>("CPU");
  const battery = useBattery();
  const processes = useProcesses(view === "PROCESSES");

  useEffect(() => window.api.subscribeChangeView(setView), []);

  const latest = history.at(-1);
  const series = useMemo(
    () => ({
      CPU: history.map((snapshot) => snapshot.cpuUsage.total),
      RAM: history.map((snapshot) => snapshot.ramUsage),
      STORAGE: history.map((snapshot) => snapshot.storageData.percentage / 100),
    }),
    [history],
  );

  const storage = latest?.storageData;
  const cards: Array<{ view: View; value: string; meta: string; data: number[] }> = [
    {
      view: "CPU",
      value: percent(latest?.cpuUsage.total ?? 0),
      meta: staticData ? `${staticData.cpuModel} · ${staticData.cpuCores} cores` : "—",
      data: series.CPU,
    },
    {
      view: "RAM",
      value: percent(latest?.ramUsage ?? 0),
      meta: `${staticData?.totalMemory ?? "—"} GB total`,
      data: series.RAM,
    },
    {
      view: "STORAGE",
      value: `${storage?.percentage ?? 0}%`,
      meta: storage ? `${storage.used} of ${storage.total} GB used` : "—",
      data: series.STORAGE,
    },
    {
      view: "BATTERY",
      value: battery.hasBattery ? percent(battery.level) : "—",
      meta: battery.hasBattery ? (battery.charging ? "Charging" : "On battery") : "No battery detected",
      data: [],
    },
    {
      view: "PROCESSES",
      value: `${processes.length}`,
      meta: view === "PROCESSES" ? "running processes" : "open view to load",
      data: [],
    },
  ];
  const active = cards.find((card) => card.view === view) ?? cards[0];

  return (
    <div className="app">
      <Titlebar
        title="Task Manager"
        subtitle={
          staticData
            ? `${staticData.hostname} · ${staticData.osType} ${staticData.osRelease}`
            : "Loading system info…"
        }
      />

      <div className="layout">
        <aside className="sidebar">
          {cards.map((card) => (
            <MetricCard
              key={card.view}
              {...card}
              active={card.view === view}
              onSelect={() => setView(card.view)}
            />
          ))}
        </aside>

        <section className="content">
          {view === "PROCESSES" ? (
            <ProcessesView key={view} processes={processes} />
          ) : view === "BATTERY" ? (
            <BatteryView key={view} battery={battery} />
          ) : (
            <MetricView
              key={view}
              view={view}
              value={active.value}
              meta={active.meta}
              series={series[view]}
              ready={history.length > 1}
            />
          )}
          <StatusFooter staticData={staticData} latest={latest} />
        </section>
      </div>
    </div>
  );
}
