# Task Manager

A Windows task manager built with Electron, React and TypeScript. It shows live CPU, memory, storage and battery stats, and lets you end processes from a custom frameless window.

![CPU view in dark theme](docs/screenshots/dark-cpu.png)

More screenshots: [processes, dark](docs/screenshots/dark-processes.png) · [processes, light](docs/screenshots/light-processes.png) · [CPU, light](docs/screenshots/light-cpu.png)

## What it does

- Live CPU, memory and storage stats, with a 60-sample history chart and sidebar sparklines
- Process list sorted by CPU, showing PID, CPU %, memory and an End button
- Battery view with charge level and time estimates; desktops get a "No battery detected" state
- Dark and light themes, saved between launches
- Custom titlebar, tray icon and native View / polling interval menu
- Polling pauses while the window is hidden or minimized

## Stack

Electron 45, React 19, TypeScript, electron-vite and electron-builder. UI text is Source Sans 3, numbers use JetBrains Mono, and both fonts are bundled with the app.

Charts are plain SVG components. The app only needs one line/area style, so a chart library would add weight without adding anything here.

## Run it

Needs Node.js 22+ on Windows 10/11 x64.

```bash
npm install
npm run dev
```

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build in outdir/
npm run dist        # build + NSIS installer in release/
```

`npm run dist` produces `release/Task Manager Setup 0.1.0.exe`. It installs per user under `%LOCALAPPDATA%\Programs\task-manager` and does not need admin rights.

## How it works

- `electron/` is the main process. It creates the window and tray, owns the app menu, polls system stats, and handles process listing and killing.
- CPU usage comes from diffing `os.cpus()` tick counters. Memory is derived from `os.totalmem()` and `os.freemem()`, storage uses `fs.statfsSync`, and processes come from a single PowerShell call with overlapping calls coalesced.
- The preload exposes a typed `window.api` over `contextBridge`. `contextIsolation` and `sandbox` are enabled, `nodeIntegration` is disabled, and IPC handlers check the sender frame.
- The renderer is split into hooks, views and components. Hooks own subscriptions and polling; views only render. The production CSP is added at build time in `electron.vite.config.ts`.

## Notes

- Process listing and killing use PowerShell and `taskkill`, so they only work on Windows. Other platforms return an empty process list.
- The installer is not code-signed, so Windows SmartScreen will show an unknown publisher warning on first run.
- No auto-update, GPU monitoring or disk I/O yet.
