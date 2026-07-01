use std::time::{SystemTime, UNIX_EPOCH};

use sysinfo::System;

use crate::{
    domain::system_snapshot::{CpuCore, MemoryInfo, ProcessInfo, SystemSnapshot},
    ports::snapshot_souce::SnapshotSource,
};

pub struct SysinfoSource {
    sys: System,
}

impl SysinfoSource {
    pub fn new() -> Self {
        let mut sys = System::new_all();
        sys.refresh_all();
        Self { sys }
    }
}

impl SnapshotSource for SysinfoSource {
    fn collect(&mut self) -> SystemSnapshot {
        self.sys.refresh_cpu_usage();
        self.sys.refresh_memory();
        self.sys
            .refresh_processes(sysinfo::ProcessesToUpdate::All, true);

        let cores = self
            .sys
            .cpus()
            .iter()
            .enumerate()
            .map(|(id, c)| CpuCore {
                id,
                usage_percent: c.cpu_usage(),
            })
            .collect();

        let memory = MemoryInfo {
            total_kb: self.sys.total_memory() / 1024,
            used_kb: self.sys.used_memory() / 1024,
            swap_total_kb: self.sys.total_swap() / 1024,
            swap_used_kb: self.sys.used_swap() / 1024,
        };

        let mut processes: Vec<ProcessInfo> = self
            .sys
            .processes()
            .values()
            .map(|p| ProcessInfo {
                pid: p.pid().as_u32(),
                name: p.name().to_string_lossy().to_string(),
                cpu_usage: p.cpu_usage(),
                memory_kb: p.memory() / 1024,
                status: format!("{:?}", p.status()),
                user: p.user_id().map(|_| "—".to_string()),
            })
            .collect();

        processes.sort_by(|a, b| b.cpu_usage.partial_cmp(&a.cpu_usage).unwrap());

        SystemSnapshot {
            timestamp_ms: SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_millis(),

            load_avg: {
                let l = System::load_average();
                (l.one, l.five, l.fifteen)
            },

            cores,
            memory,
            processes,
            uptime_secs: System::uptime(),
        }
    }
}
