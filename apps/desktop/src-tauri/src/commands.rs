use std::fs;
use std::path::Path;

use base64::Engine;
use tauri::{AppHandle, Manager, Webview};
use tauri_plugin_clipboard_manager::ClipboardExt;

use crate::{logging, DesktopState};

/// 仅允许本应用内嵌页面与开发态本地页面调用原生命令。
fn ensure_trusted_page(webview: &Webview) -> Result<(), String> {
    let url = webview
        .url()
        .map_err(|error| format!("无法读取页面地址：{error}"))?;
    let host = url.host_str().unwrap_or_default();
    let local_dev = cfg!(debug_assertions) && matches!(host, "localhost" | "127.0.0.1");
    let trusted = match url.scheme() {
        "tauri" => host == "localhost",
        "http" => host == "tauri.localhost" || local_dev,
        "https" => local_dev,
        _ => false,
    };

    if trusted {
        Ok(())
    } else {
        Err("当前页面无权使用桌面端能力".to_string())
    }
}

#[tauri::command]
pub fn copy_text(app: AppHandle, webview: Webview, text: String) -> Result<(), String> {
    ensure_trusted_page(&webview)?;
    if text.len() > 1024 * 1024 {
        return Err("复制内容超过 1 MB".to_string());
    }
    app.clipboard()
        .write_text(text)
        .map_err(|error| format!("写入剪贴板失败：{error}"))
}

#[tauri::command]
pub fn copy_html(app: AppHandle, webview: Webview, html: String, alt: Option<String>) -> Result<(), String> {
    ensure_trusted_page(&webview)?;
    if html.len() > 2 * 1024 * 1024 || alt.as_ref().is_some_and(|text| text.len() > 1024 * 1024) {
        return Err("复制内容超过大小限制".to_string());
    }
    app.clipboard()
        .write_html(html, alt)
        .map_err(|error| format!("写入剪贴板失败：{error}"))
}

#[tauri::command]
pub fn copy_image(
    app: AppHandle,
    webview: Webview,
    rgba_base64: String,
    width: u32,
    height: u32,
) -> Result<(), String> {
    ensure_trusted_page(&webview)?;
    if width == 0 || height == 0 || width > 8192 || height > 8192 {
        return Err("图片尺寸不合法".to_string());
    }
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(rgba_base64.as_bytes())
        .map_err(|error| format!("图片数据解码失败：{error}"))?;
    let expected = (width as usize)
        .checked_mul(height as usize)
        .and_then(|pixels| pixels.checked_mul(4))
        .ok_or_else(|| "图片尺寸不合法".to_string())?;
    if bytes.len() != expected {
        return Err("图片数据长度不匹配".to_string());
    }
    let image = tauri::image::Image::new_owned(bytes, width, height);
    app.clipboard()
        .write_image(&image)
        .map_err(|error| format!("写入剪贴板失败：{error}"))
}

#[tauri::command]
pub fn log_web_event(level: String, message: String) {
    let level = match level.as_str() {
        "error" | "warn" | "info" => level,
        _ => "info".to_string(),
    };
    let message: String = message.chars().take(4000).collect();
    logging::write(&level, "web", &message);
}

#[tauri::command]
pub fn set_web_build(app: AppHandle, webview: Webview, build: String) -> Result<(), String> {
    ensure_trusted_page(&webview)?;
    let build = build.trim();
    if build.len() > 64
        || !build
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-' | ':' | '/' | ' '))
    {
        return Err("内容版本标识不合法".to_string());
    }
    if let Ok(mut slot) = app.state::<DesktopState>().web_build.lock() {
        *slot = build.to_string();
    }
    logging::write("info", "web", &format!("content {build}"));
    Ok(())
}

#[tauri::command]
pub fn open_logs() -> Result<(), String> {
    let dir = logging::log_dir().ok_or_else(|| "日志目录尚未初始化".to_string())?;
    fs::create_dir_all(&dir).map_err(|error| format!("无法创建日志目录：{error}"))?;
    open_folder(&dir)
}

#[tauri::command]
pub fn open_external(_app: AppHandle, webview: Webview, url: String) -> Result<(), String> {
    ensure_trusted_page(&webview)?;
    let parsed = tauri::Url::parse(&url).map_err(|error| format!("链接无效：{error}"))?;
    if !matches!(parsed.scheme(), "http" | "https" | "mailto") {
        return Err("仅支持打开 http/https/mailto 链接".to_string());
    }
    open_external_target(parsed.as_str())
}

pub fn open_external_target(target: &str) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(target)
            .spawn()
            .map_err(|error| format!("打开外部链接失败：{error}"))?;
        return Ok(());
    }

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", target])
            .creation_flags(0x08000000)
            .spawn()
            .map_err(|error| format!("打开外部链接失败：{error}"))?;
        return Ok(());
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    {
        std::process::Command::new("xdg-open")
            .arg(target)
            .spawn()
            .map_err(|error| format!("打开外部链接失败：{error}"))?;
        return Ok(());
    }

    #[allow(unreachable_code)]
    Err("当前平台不支持打开外部链接".to_string())
}

pub fn open_folder(path: &Path) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(path)
            .status()
            .map_err(|error| format!("无法打开目录：{error}"))?;
        return Ok(());
    }

    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(path)
            .status()
            .map_err(|error| format!("无法打开目录：{error}"))?;
        return Ok(());
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    {
        std::process::Command::new("xdg-open")
            .arg(path)
            .status()
            .map_err(|error| format!("无法打开目录：{error}"))?;
        return Ok(());
    }

    #[allow(unreachable_code)]
    Err("当前平台不支持打开目录".to_string())
}
