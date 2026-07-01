use std::time::Duration;

use axum::{Router, routing::get};
use tokio::sync::broadcast;
use tower_http::cors::CorsLayer;

use crate::{
    adapters::sysinfo_source::SysinfoSource,
    infrastructure::{collector_task::spawn_collector, http::ws_handler::ws_handler},
};

mod adapters;
mod domain;
mod infrastructure;
mod ports;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();

    let (tx, _rx) = broadcast::channel(16);
    spawn_collector(
        SysinfoSource::new(),
        tx.clone(),
        Duration::from_millis(1000),
    );

    let app = Router::new()
        .route("/ws", get(ws_handler))
        .with_state(tx)
        .layer(CorsLayer::permissive());

    let listener = tokio::net::TcpListener::bind("0.0.0.0:8080").await.unwrap();
    tracing::info!("rhtop server rodando em :8080");
    axum::serve(listener, app).await.unwrap();
}
