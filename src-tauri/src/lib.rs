use serde::Serialize;
use std::process::Command;
use tauri::Manager;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemInfo {
    distro: String,
    distro_id: String,
    pretty_name: String,
    kernel: String,
    hostname: String,
    desktop: String,
    session_type: String,
    uptime: String,
}

#[tauri::command]
fn system_info() -> SystemInfo {
    let os_release = std::fs::read_to_string("/etc/os-release").unwrap_or_default();
    let mut pretty_name = String::new();
    let mut distro_id = String::new();
    for line in os_release.lines() {
        if let Some((k, v)) = line.split_once('=') {
            let v = v.trim_matches('"');
            if k == "PRETTY_NAME" {
                pretty_name = v.to_string();
            } else if k == "ID" {
                distro_id = v.to_string();
            }
        }
    }

    let distro = if pretty_name.is_empty() {
        distro_id.clone()
    } else {
        pretty_name.clone()
    };

    let kernel = run_capture("uname", &["-r"]).trim().to_string();
    let hostname = run_capture("hostname", &[]).trim().to_string();
    let desktop = std::env::var("XDG_CURRENT_DESKTOP").unwrap_or_default();
    let session_type = std::env::var("XDG_SESSION_TYPE").unwrap_or_default();
    let uptime = read_uptime();

    SystemInfo {
        distro,
        distro_id,
        pretty_name,
        kernel,
        hostname,
        desktop,
        session_type,
        uptime,
    }
}

fn read_uptime() -> String {
    let raw = std::fs::read_to_string("/proc/uptime").unwrap_or_default();
    let seconds: f64 = raw.split_whitespace().next().and_then(|s| s.parse().ok()).unwrap_or(0.0);
    let total = seconds as u64;
    let days = total / 86400;
    let hours = (total % 86400) / 3600;
    let mins = (total % 3600) / 60;
    if days > 0 {
        format!("{days}d {hours}h {mins}m")
    } else if hours > 0 {
        format!("{hours}h {mins}m")
    } else {
        format!("{mins}m")
    }
}

#[tauri::command]
async fn power_action(action: String) -> Result<String, String> {
    let (cmd, args): (&str, &[&str]) = match action.as_str() {
        "poweroff" => ("systemctl", &["poweroff"]),
        "reboot" => ("systemctl", &["reboot"]),
        "suspend" => ("systemctl", &["suspend"]),
        "hibernate" => ("systemctl", &["hibernate"]),
        "hybrid-sleep" => ("systemctl", &["hybrid-sleep"]),
        "cancel" => ("systemctl", &["cancel"]),
        "lock" => ("loginctl", &["lock-session"]),
        "logout" => return do_logout(),
        _ => return Err(format!("unknown action: {action}")),
    };

    run_system(&cmd, &args).map(|_| action)
}

fn do_logout() -> Result<String, String> {
    // GNOME session quits cleanly first; fall back to loginctl.
    let gnome = Command::new("gnome-session-quit")
        .args(["--logout", "--no-prompt"])
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .status();

    if let Ok(status) = gnome {
        if status.success() {
            return Ok("logout".to_string());
        }
    }

    // Fallback: terminate the current session via logind.
    let session = std::env::var("XDG_SESSION_ID").unwrap_or_default();
    if session.is_empty() {
        return Err("no session id; logout failed".to_string());
    }
    let out = Command::new("loginctl")
        .args(["terminate-session", &session])
        .output()
        .map_err(|e| e.to_string())?;
    if out.status.success() {
        Ok("logout".to_string())
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

fn run_system(cmd: &str, args: &[&str]) -> Result<(), String> {
    let out = Command::new(cmd)
        .args(args)
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::piped())
        .output()
        .map_err(|e| e.to_string())?;

    if out.status.success() {
        Ok(())
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

fn run_capture(cmd: &str, args: &[&str]) -> String {
    Command::new(cmd)
        .args(args)
        .output()
        .map(|o| String::from_utf8_lossy(&o.stdout).to_string())
        .unwrap_or_default()
}

#[tauri::command]
fn close_window(app: tauri::AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.close();
    }
}

#[tauri::command]
fn minimize_window(app: tauri::AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.minimize();
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            system_info,
            power_action,
            close_window,
            minimize_window
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
