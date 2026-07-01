import { useEffect, useRef, useState } from "react";

export interface CpuCore {
  id: number;
  usage_percent: number;
}

export interface MemoryInfo {
  total_kb: number;
  used_kb: number;
  swap_total_kb: number;
  swap_used_kb: number;
}

export interface ProcessInfo {
  pid: number;
  name: string;
  cpu_usage: number;
  memory_kb: number;
  status: string;
  user: string | null;
}

export interface SystemSnapshot {
  timestamp_ms: number;
  load_avg: [number, number, number];
  cores: CpuCore[];
  memory: MemoryInfo;
  processes: ProcessInfo[];
  uptime_secs: number;
}

export function useSystemSnapshot(wsUrl: string) {
  const [snapshot, setSnapshot] = useState<SystemSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    let cancelled = false;

    function connect() {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);
      ws.onclose = () => {
        setConnected(false);
        if (!cancelled) setTimeout(connect, 1000); // reconexão simples
      };
      ws.onmessage = (event) => {
        setSnapshot(JSON.parse(event.data) as SystemSnapshot);
      };
    }

    connect();

    return () => {
      cancelled = true;
      wsRef.current?.close();
    };
  }, [wsUrl]);

  return { snapshot, connected };
}
