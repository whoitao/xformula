use tauri::menu::{
    CheckMenuItemBuilder, MenuBuilder, MenuItemBuilder, PredefinedMenuItem, SubmenuBuilder,
};
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_dialog::DialogExt;

use crate::{commands, logging, update, update::UpdateState};

pub const MENU_EVENT: &str = "desktop-menu";

pub fn build(app: &AppHandle) -> tauri::Result<()> {
    let about = MenuItemBuilder::with_id("app-about", "关于 XFormula").build(app)?;
    let check_updates = MenuItemBuilder::with_id("app-check-updates", "检查更新…").build(app)?;
    let auto_update = CheckMenuItemBuilder::with_id("app-toggle-auto-update", "自动检查更新")
        .checked(app.state::<UpdateState>().auto_check())
        .build(app)?;
    let open_logs = MenuItemBuilder::with_id("app-open-logs", "打开日志目录").build(app)?;
    let clear_data = MenuItemBuilder::with_id("app-clear-data", "清除网站数据…").build(app)?;
    let app_menu = SubmenuBuilder::new(app, "XFormula")
        .item(&about)
        .item(&check_updates)
        .item(&auto_update)
        .separator()
        .item(&open_logs)
        .item(&clear_data)
        .separator()
        .item(&PredefinedMenuItem::quit(app, Some("退出 XFormula"))?)
        .build()?;

    let edit_menu = SubmenuBuilder::new(app, "编辑")
        .item(&PredefinedMenuItem::undo(app, Some("撤销"))?)
        .item(&PredefinedMenuItem::redo(app, Some("重做"))?)
        .separator()
        .item(&PredefinedMenuItem::cut(app, Some("剪切"))?)
        .item(&PredefinedMenuItem::copy(app, Some("复制"))?)
        .item(&PredefinedMenuItem::paste(app, Some("粘贴"))?)
        .item(&PredefinedMenuItem::select_all(app, Some("全选"))?)
        .build()?;

    let view_reload = MenuItemBuilder::with_id("view-reload", "重新加载")
        .accelerator("CmdOrCtrl+R")
        .build(app)?;
    let view_menu = SubmenuBuilder::new(app, "视图")
        .item(&view_reload)
        .build()?;

    let window_menu = SubmenuBuilder::new(app, "窗口")
        .item(&PredefinedMenuItem::minimize(app, Some("最小化"))?)
        .item(&PredefinedMenuItem::close_window(app, Some("关闭窗口"))?)
        .build()?;

    let menu = MenuBuilder::new(app)
        .items(&[&app_menu, &edit_menu, &view_menu, &window_menu])
        .build()?;
    app.set_menu(menu)?;
    Ok(())
}

/** 更新开关变化后重建菜单以刷新勾选状态；调用方可能来自工作线程，统一回主线程。 */
pub fn refresh(app: &AppHandle) {
    let handle = app.clone();
    if let Err(error) = app.run_on_main_thread(move || {
        if let Err(error) = build(&handle) {
            logging::write("warn", "menu", &format!("rebuild failed: {error}"));
        }
    }) {
        logging::write("warn", "menu", &format!("schedule rebuild failed: {error}"));
    }
}

pub fn handle_event(app: &AppHandle, event: tauri::menu::MenuEvent) {
    let id = event.id().as_ref();

    match id {
        "app-about" => update::show_about(app),
        "app-check-updates" => update::check_manual(app),
        "app-toggle-auto-update" => {
            app.state::<UpdateState>().toggle_auto_check(app);
            refresh(app);
            if let Err(error) = app.emit(MENU_EVENT, "auto-update-changed") {
                logging::write("warn", "menu", &format!("emit failed: {error}"));
            }
        }
        "app-open-logs" => {
            if let Err(error) = commands::open_logs() {
                logging::write("error", "menu", &format!("open log dir failed: {error}"));
            }
        }
        "app-clear-data" => clear_site_data(app),
        "view-reload" => {
            if let Some(window) = app.get_webview_window("main") {
                if let Err(error) = window.reload() {
                    logging::write("error", "menu", &format!("reload failed: {error}"));
                }
            }
        }
        _ => {}
    }
}

fn clear_site_data(app: &AppHandle) {
    let handle = app.clone();
    std::thread::spawn(move || {
        let confirmed = handle
            .dialog()
            .message("将清除桌面端的收藏、最近使用、主题/语言偏好与缓存，然后重新加载页面。")
            .title("清除网站数据")
            .buttons(tauri_plugin_dialog::MessageDialogButtons::OkCancelCustom(
                "清除".to_string(),
                "取消".to_string(),
            ))
            .blocking_show();

        if !confirmed {
            return;
        }

        if let Some(window) = handle.get_webview_window("main") {
            if let Err(error) = window.clear_all_browsing_data() {
                logging::write("error", "menu", &format!("clear data failed: {error}"));
            }
            if let Err(error) = window.reload() {
                logging::write("error", "menu", &format!("reload failed: {error}"));
            }
        }
    });
}
