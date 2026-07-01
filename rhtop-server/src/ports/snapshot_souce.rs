use crate::domain::system_snapshot::SystemSnapshot;

pub trait SnapshotSource: Send + Sync {
    fn collect(&mut self) -> SystemSnapshot;
}
