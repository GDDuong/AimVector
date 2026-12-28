use std::{
    fs,
    io::{self, Write},
    path::{Path, PathBuf},
};
use tauri::Manager;

fn path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    app.path()
        .data_dir()
        .map(|root| root.join("AimVector").join("state.json"))
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn read_state(app: tauri::AppHandle) -> Result<Option<serde_json::Value>, String> {
    match fs::read(path(&app)?) {
        Ok(bytes) => serde_json::from_slice(&bytes)
            .map(Some)
            .map_err(|e| e.to_string()),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}
fn replace(dest: &Path, data: &[u8]) -> io::Result<()> {
    fs::create_dir_all(dest.parent().unwrap())?;
    let tmp = dest.with_extension(format!("{}.tmp", std::process::id()));
    let mut file = fs::File::create(&tmp)?;
    file.write_all(data)?;
    file.sync_all()?;
    drop(file);
    fs::rename(tmp, dest)
}
#[tauri::command]
pub fn write_state(app: tauri::AppHandle, state: serde_json::Value) -> Result<(), String> {
    let bytes = serde_json::to_vec_pretty(&state).map_err(|e| e.to_string())?;
    replace(&path(&app)?, &bytes).map_err(|e| e.to_string())
}
