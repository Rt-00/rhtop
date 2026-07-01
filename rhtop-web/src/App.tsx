import { useSystemSnapshot } from "./hooks/useSystemSnapshot";

export default function App() {
  const { snapshot, connected } = useSystemSnapshot("ws://localhost:8080/ws");

  if (!snapshot) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-950 font-mono text-sm text-neutral-400">
        Conectando... ({connected ? "aberto" : "aguardando"})
      </div>
    );
  }

  const memUsedGb = snapshot.memory.used_kb / 1024 / 1024;
  const memTotalGb = snapshot.memory.total_kb / 1024 / 1024;
  const memPercent = (memUsedGb / memTotalGb) * 100;

  return (
    <div className="min-h-screen bg-neutral-950 p-4 font-mono text-sm text-neutral-200">
      {/* Header */}
      <header className="mb-4 flex items-center justify-between rounded-md bg-neutral-900 px-4 py-2">
        <span className="text-neutral-400">
          Load avg:{" "}
          <span className="text-emerald-400">
            {snapshot.load_avg.join(" / ")}
          </span>
        </span>
        <span className="text-neutral-400">
          Uptime:{" "}
          <span className="text-emerald-400">
            {Math.floor(snapshot.uptime_secs / 3600)}h
          </span>
        </span>
      </header>

      {/* CPU cores */}
      <section className="mb-4 grid grid-cols-2 gap-2 rounded-md bg-neutral-900 p-4 sm:grid-cols-4">
        {snapshot.cores.map((c) => (
          <div key={c.id} className="flex items-center gap-2">
            <span className="w-12 shrink-0 text-neutral-400">CPU{c.id}</span>
            <div className="h-3 flex-1 overflow-hidden rounded bg-neutral-800">
              <div
                className={`h-full transition-all ${
                  c.usage_percent > 80
                    ? "bg-red-500"
                    : c.usage_percent > 50
                      ? "bg-amber-500"
                      : "bg-emerald-500"
                }`}
                style={{ width: `${c.usage_percent}%` }}
              />
            </div>
            <span className="w-10 shrink-0 text-right text-neutral-400">
              {c.usage_percent.toFixed(0)}%
            </span>
          </div>
        ))}
      </section>

      {/* Memory */}
      <section className="mb-4 rounded-md bg-neutral-900 p-4">
        <div className="mb-1 flex justify-between text-neutral-400">
          <span>Memória</span>
          <span>
            {memUsedGb.toFixed(1)} GB / {memTotalGb.toFixed(1)} GB
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded bg-neutral-800">
          <div
            className="h-full bg-sky-500 transition-all"
            style={{ width: `${memPercent}%` }}
          />
        </div>
      </section>

      {/* Process table */}
      <section className="overflow-hidden rounded-md bg-neutral-900">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-neutral-800 text-neutral-400">
              <th className="px-3 py-2 font-normal">PID</th>
              <th className="px-3 py-2 font-normal">Nome</th>
              <th className="px-3 py-2 font-normal">CPU%</th>
              <th className="px-3 py-2 font-normal">MEM</th>
              <th className="px-3 py-2 font-normal">Status</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.processes.slice(0, 50).map((p) => (
              <tr
                key={p.pid}
                className="border-b border-neutral-800/50 hover:bg-neutral-800/50"
              >
                <td className="px-3 py-1.5 text-neutral-400">{p.pid}</td>
                <td className="px-3 py-1.5">{p.name}</td>
                <td className="px-3 py-1.5 text-emerald-400">
                  {p.cpu_usage.toFixed(1)}
                </td>
                <td className="px-3 py-1.5 text-neutral-400">
                  {(p.memory_kb / 1024).toFixed(1)} MB
                </td>
                <td className="px-3 py-1.5 text-neutral-500">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
