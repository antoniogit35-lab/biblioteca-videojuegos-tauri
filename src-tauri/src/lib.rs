use std::path::{Path, PathBuf};
use std::process::Command;
use tauri::{AppHandle, Manager};

// 1. Comando para cerrar la ventana nativamente sin dejar procesos colgados
#[tauri::command]
fn close_application(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.close();
    }
}

// 2. Comando para lanzar el emulador correspondiente de forma portable
#[tauri::command]
fn launch_emulator(platform_key: String) -> Result<String, String> {
    // Mapa de rutas relativas exactas para cada plataforma
    let relative_path = match platform_key.to_lowercase().as_str() {
        "3ds" | "nintendo 3ds" => "Emuladores/Citra/citra-qt.exe",
        "gc" | "gamecube" | "nintendo gamecube" => "Emuladores/Dolphin GameCube/Dolphin.exe",
        "wii" => "Emuladores/Dolphin Wii/Dolphin.exe",
        "ps1" | "playstation" | "psx" => "Emuladores/DuckStation/duckstation-qt-x64-ReleaseLTCG.exe",
        "n64" | "nintendo 64" => "Emuladores/Gopher64/gopher64-windows-x86_64.exe",
        "ds" | "nintendo ds" => "Emuladores/MelonDS/melonDS.exe",
        "ps2" | "playstation 2" => "Emuladores/PCSX2/pcsx2-qt.exe",
        "psp" => "Emuladores/PPSSPP/PPSSPPWindows64.exe",
        "ps3" | "playstation 3" => "Emuladores/RPCS3/rpcs3.exe",
        "ps4" | "playstation 4" => "Emuladores/Shad PS4/0.18.0/shadPS4QtLauncher.exe",
        "gb" | "gameboy" | "game boy" => "Emuladores/SkyEmu/SkyEmu-v5-Windows.exe",
        _ => return Err(format!("Plataforma no reconocida: {}", platform_key)),
    };

    // Buscamos la ruta en varias ubicaciones posibles (en dev, en App/, o en raíz de Biblioteca-Videojuegos)
    let candidates = [
        PathBuf::from(format!("../{}", relative_path)),
        PathBuf::from(format!("../../{}", relative_path)),
        PathBuf::from(format!("./{}", relative_path)),
        PathBuf::from(format!("E:/Biblioteca-Videojuegos/{}", relative_path)),
    ];

    let mut found_exe: Option<PathBuf> = None;
    for candidate in &candidates {
        if candidate.exists() {
            found_exe = Some(candidate.clone());
            break;
        }
    }

    let exe_path = match found_exe {
        Some(p) => p,
        None => {
            // Fallback: si no la encuentra en las relativas, usa la primera candidata
            candidates[0].clone()
        }
    };

    println!("Iniciando emulador en: {:?}", exe_path);

    // Obtener directorio del emulador para ejecutarlo en su propio contexto portable
    let working_dir = exe_path.parent().unwrap_or(Path::new("."));

    match Command::new(&exe_path)
        .current_dir(working_dir)
        .spawn()
    {
        Ok(_) => Ok(format!("Emulador iniciado: {:?}", exe_path)),
        Err(e) => Err(format!(
            "No se pudo iniciar el ejecutable {:?}: {}",
            exe_path, e
        )),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![close_application, launch_emulator])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}