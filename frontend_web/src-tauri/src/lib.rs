//! Desktop shell for the local, source-first PDF revision application.

use std::{fs, path::PathBuf};

use core_rag::Store;
use serde::Serialize;
use tauri::{AppHandle, Manager};

/// Document metadata safe to expose to the React interface.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct LibraryDocument {
    id: i64,
    title: String,
    page_count: u32,
}

/// Resolves and initializes the application-owned data directory.
fn database_path(app: &AppHandle) -> Result<PathBuf, String> {
    let data_dir = app
        .path()
        .app_local_data_dir()
        .map_err(|error| format!("impossible de déterminer le dossier de données : {error}"))?;
    fs::create_dir_all(&data_dir)
        .map_err(|error| format!("impossible de créer le dossier de données : {error}"))?;
    Ok(data_dir.join("textocr.db"))
}

/// Lists documents already indexed in the application-owned SQLite library.
#[tauri::command]
fn list_library_documents(app: AppHandle) -> Result<Vec<LibraryDocument>, String> {
    let store = Store::open(&database_path(&app)?).map_err(|error| error.to_string())?;
    store
        .documents()
        .map_err(|error| error.to_string())
        .map(|documents| {
            documents
                .into_iter()
                .map(|document| LibraryDocument {
                    id: document.id.get(),
                    title: document.title,
                    page_count: document.page_count,
                })
                .collect()
        })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![list_library_documents])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
