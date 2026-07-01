use std::time::Duration;

use tokio::sync::broadcast;

use crate::{domain::system_snapshot::SystemSnapshot, ports::snapshot_souce::SnapshotSource};

pub fn spawn_collector(
    mut source: impl SnapshotSource + 'static,
    tx: broadcast::Sender<SystemSnapshot>,
    interval: Duration,
) {
    tokio::spawn(async move {
        let mut ticker = tokio::time::interval(interval);

        loop {
            ticker.tick().await;
            let snapshot = source.collect();

            // Ignora erro se não houver assinantes no momento
            let _ = tx.send(snapshot);
        }
    });
}
