use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct CpuCore {
    pub id: usize,
    pub usage_percent: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct MemoryInfo {
    pub total_kb: u64,
    pub used_kb: u64,
    pub swap_total_kb: u64,
    pub swap_used_kb: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct ProcessInfo {
    pub pid: u32,
    pub name: String,
    pub cpu_usage: f32,
    pub memory_kb: u64,
    pub status: String,
    pub user: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct SystemSnapshot {
    pub timestamp_ms: u128,
    pub load_avg: (f64, f64, f64),
    pub cores: Vec<CpuCore>,
    pub memory: MemoryInfo,
    pub processes: Vec<ProcessInfo>,
    pub uptime_secs: u64,
}
