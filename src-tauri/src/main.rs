// Prevents an extra console window on Windows in release builds.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;

/// Returned by the `app_info` command (typed on the frontend as `AppInfo`).
#[derive(Serialize)]
struct AppInfo {
    name: String,
    version: String,
    tauri: &'static str,
    os: &'static str,
    arch: &'static str,
    debug: bool,
}

/// Example command: no arguments, returns typed data.
#[tauri::command]
fn app_info(app: tauri::AppHandle) -> AppInfo {
    let pkg = app.package_info();
    AppInfo {
        name: pkg.name.clone(),
        version: pkg.version.to_string(),
        tauri: tauri::VERSION,
        os: std::env::consts::OS,
        arch: std::env::consts::ARCH,
        debug: cfg!(debug_assertions),
    }
}

/// Example command: one argument, one result. The error type would be a `Result<T, String>`
/// when a command can fail — the frontend `attempt()` turns a rejected promise into a toast.
#[tauri::command]
fn greet(name: &str) -> String {
    let name = name.trim();
    if name.is_empty() {
        "Hello, world! This text came from Rust.".to_string()
    } else {
        format!("Hello, {name}! This text came from Rust.")
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![app_info, greet])
        .run(tauri::generate_context!())
        .expect("error while running the application");
}
