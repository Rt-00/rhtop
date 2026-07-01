# rhtop

A real-time system monitor with a Rust backend and a React frontend — `htop`, in the browser.

The server samples CPU, memory and process data on a fixed interval and streams it to connected clients over a WebSocket. The web client renders it live.

## Project structure

```
rhtop/
├── rhtop-server/   # Rust backend (axum + sysinfo)
└── rhtop-web/      # React + Vite + Tailwind frontend
```

### rhtop-server

Collects a `SystemSnapshot` (CPU core usage, load average, memory/swap, process list) every second via [`sysinfo`](https://docs.rs/sysinfo) and broadcasts it as JSON to every WebSocket client connected on `/ws`.

Organized in a light ports/adapters style:

- `domain` — `SystemSnapshot` and related types
- `ports` — `SnapshotSource` trait
- `adapters` — `SysinfoSource`, the `sysinfo`-backed implementation
- `infrastructure` — the collector task and the axum WebSocket handler

### rhtop-web

A React app that connects to the server's WebSocket via the `useSystemSnapshot` hook and renders the live snapshot.

## Getting started

### Server

```bash
cd rhtop-server
cargo run
```

Runs on `0.0.0.0:8080`, exposing the snapshot stream at `ws://localhost:8080/ws`.

### Web

```bash
cd rhtop-web
npm install
npm run dev
```

## Requirements

- Rust (2024 edition)
- Node.js
