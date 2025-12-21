// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn get_deepgram_key() -> Result<String, String> {
    // Load .env file
    dotenvy::dotenv().ok();
    
    // Return Result instead of panicking
    std::env::var("DEEPGRAM_API_KEY")
        .map_err(|_| "DEEPGRAM_API_KEY not found in environment".to_string())
}

fn main() {
    // Load .env file at startup (optional, but good practice)
    dotenvy::dotenv().ok();
    
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_deepgram_key])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}