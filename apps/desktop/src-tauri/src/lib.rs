mod commands;
mod logging;
mod menu;
mod update;

use std::sync::Mutex;

use tauri::{AppHandle, Manager, Url, WebviewUrl, WebviewWindowBuilder};
use update::UpdateState;

pub struct DesktopState {
    /** 网页上报的内容版本标识，用于「关于」面板定位内容问题。 */
    pub web_build: Mutex<String>,
}

fn is_app_url(url: &Url) -> bool {
    let host = url.host_str().unwrap_or_default();
    let local_dev = cfg!(debug_assertions) && matches!(host, "localhost" | "127.0.0.1");
    match url.scheme() {
        "tauri" => host == "localhost",
        "http" => host == "tauri.localhost" || local_dev,
        "https" => local_dev,
        _ => false,
    }
}

fn open_external_url(_app: &AppHandle, url: &Url) {
    if matches!(url.scheme(), "http" | "https" | "mailto") {
        if let Err(error) = commands::open_external_target(url.as_str()) {
            logging::write("warn", "navigation", &format!("open external {url} failed: {error}"));
        }
    }
}

fn bridge_script() -> String {
    format!(
        r#"(function () {{
  try {{ document.documentElement.dataset.shell = "desktop"; }} catch (error) {{}}
  if (window.__XFORMULA_DESKTOP__) return;

  function resolveInvoke() {{
    return (window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke)
      || (window.__TAURI_INTERNALS__ && window.__TAURI_INTERNALS__.invoke)
      || null;
  }}

  function call(command, payload) {{
    var invoke = resolveInvoke();
    if (!invoke) return Promise.reject(new Error("desktop bridge unavailable"));
    return invoke(command, payload);
  }}

  function report(level, message) {{
    call("log_web_event", {{ level: level, message: String(message).slice(0, 4000) }}).catch(function () {{}});
  }}

  window.addEventListener("error", function (event) {{
    report("error", (event.message || "error") + " @ " + (event.filename || "") + ":" + (event.lineno || 0));
  }});
  window.addEventListener("unhandledrejection", function (event) {{
    var reason = event.reason;
    report("error", "unhandledrejection: " + ((reason && (reason.stack || reason.message)) || reason));
  }});

  window.__XFORMULA_DESKTOP__ = {{
    version: "{version}",
    platform: "{platform}",
    copyText: function (text) {{
      return call("copy_text", {{ text: String(text) }});
    }},
    copyHtml: function (html, text) {{
      return call("copy_html", {{ html: String(html), alt: text == null ? null : String(text) }});
    }},
    copyImage: function (rgbaBase64, width, height) {{
      return call("copy_image", {{ rgbaBase64: String(rgbaBase64), width: Number(width), height: Number(height) }});
    }},
    openLogs: function () {{
      return call("open_logs");
    }},
    openExternal: function (url) {{
      return call("open_external", {{ url: String(url) }});
    }},
    log: function (level, message) {{
      return call("log_web_event", {{ level: String(level), message: String(message).slice(0, 4000) }});
    }},
    setContentVersion: function (build) {{
      return call("set_web_build", {{ build: String(build).slice(0, 64) }});
    }},
    onMenu: function (handler) {{
      var listen = window.__TAURI__ && window.__TAURI__.event && window.__TAURI__.event.listen;
      if (!listen) return function () {{}};
      var pending = listen("desktop-menu", function (event) {{
        try {{ handler(String(event.payload || "")); }} catch (error) {{ report("error", error); }}
      }});
      return function () {{
        pending.then(function (unlisten) {{ unlisten(); }}).catch(function () {{}});
      }};
    }}
  }};
}})();"#,
        version = env!("CARGO_PKG_VERSION"),
        platform = std::env::consts::OS,
    )
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(DesktopState {
            web_build: Mutex::new(String::new()),
        })
        .on_menu_event(menu::handle_event)
        .setup(|app| {
            let handle = app.handle().clone();
            logging::init(&handle);
            app.manage(UpdateState::load_from_disk(&handle));
            menu::build(&handle)?;

            let script = bridge_script();
            let nav_handle = handle.clone();
            let win_handle = handle.clone();
            WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
                .title("XFormula · 公式速查")
                .inner_size(1200.0, 820.0)
                .min_inner_size(900.0, 620.0)
                .resizable(true)
                .center()
                .initialization_script(&script)
                .on_navigation(move |target| {
                    if is_app_url(&target) {
                        true
                    } else {
                        logging::write("info", "navigation", &format!("external {}", target));
                        open_external_url(&nav_handle, &target);
                        false
                    }
                })
                .on_new_window(move |url, _features| {
                    if is_app_url(&url) {
                        tauri::webview::NewWindowResponse::Allow
                    } else {
                        open_external_url(&win_handle, &url);
                        tauri::webview::NewWindowResponse::Deny
                    }
                })
                .build()?;

            update::spawn_auto_check(&handle);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::copy_text,
            commands::copy_html,
            commands::copy_image,
            commands::log_web_event,
            commands::set_web_build,
            commands::open_logs,
            commands::open_external,
        ])
        .run(tauri::generate_context!())
        .expect("error while running XFormula desktop");
}
