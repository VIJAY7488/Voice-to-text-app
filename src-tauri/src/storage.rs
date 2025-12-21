use tauri::command;
use std::fs;
use std::path::PathBuf;

#[command]
pub fn storage_get(app_handle: tauri::AppHandle, key: String) -> Result<Option<String>, String> {
    let app_dir = app_handle.path_resolver()
        .app_data_dir()
        .ok_or("Failed to get app data directory")?;
    
    fs::create_dir_all(&app_dir).map_err(|e| e.to_string())?;
    
    let file_path = app_dir.join(format!("{}.txt", key));
    
    if file_path.exists() {
        let content = fs::read_to_string(file_path).map_err(|e| e.to_string())?;
        Ok(Some(content))
    } else {
        Ok(None)
    }
}

#[command]
pub fn storage_set(app_handle: tauri::AppHandle, key: String, value: String) -> Result<(), String> {
    let app_dir = app_handle.path_resolver()
        .app_data_dir()
        .ok_or("Failed to get app data directory")?;
    
    fs::create_dir_all(&app_dir).map_err(|e| e.to_string())?;
    
    let file_path = app_dir.join(format!("{}.txt", key));
    fs::write(file_path, value).map_err(|e| e.to_string())?;
    
    Ok(())
}

#[command]
pub fn storage_delete(app_handle: tauri::AppHandle, key: String) -> Result<(), String> {
    let app_dir = app_handle.path_resolver()
        .app_data_dir()
        .ok_or("Failed to get app data directory")?;
    
    let file_path = app_dir.join(format!("{}.txt", key));
    
    if file_path.exists() {
        fs::remove_file(file_path).map_err(|e| e.to_string())?;
    }
    
    Ok(())
}