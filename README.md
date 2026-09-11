# 🎮 Biblioteca de Videojuegos · Launcher & Frontend de Preservación

Aplicación de escritorio **Big Picture / Launcher** desarrollada con **Tauri v2, TypeScript, Vite y Three.js** para la gestión, visualización interactiva 3D y ejecución portable de una colección de videojuegos físicos preservados en almacenamiento externo (HDD).

---

## 🌟 Características Principales

- **Visor 3D Interactivo**:
  - Modelos GLB renderizados en tiempo real con iluminación volumétrica y halo de luz en la base.
  - Auto-encuadre y auto-escalado dinámico de cada consola.
  - Rotación libre 360° en todos los ejes con ratón o stick derecho del mando.
- **Carrusel Panorámico & Transiciones Cinematográficas**:
  - Carrusel horizontal superior con miniaturas laterales.
  - Carrusel inferior de carátulas desplegable con animación vertical fluida.
  - Ficha central destacada con título, año, región, estado de dump y compatibilidad.
- **Marco Tecnológico HUD**:
  - Diseño futurista estilo cabina/portal con cuatro vértices funcionales:
    - ⏻ **Apagado / Salir**: Cierre nativo de la ventana y proceso.
    - ℹ **Información**: Panel lateral con notas técnicas y guías de emulación específicas de cada plataforma.
    - 💾 **Storage Status**: Indicador de modo HDD portable.
    - 📊 **Contador Total**: Métricas en tiempo real de juegos registrados.
- **Soporte Completo para Mandos y Teclado**:
  - Reconocimiento automático de **PlayStation (DualSense/DualShock)**, **Xbox** y **Teclado**.
  - Barra de pistas (*prompts*) que se adapta en caliente al último periférico utilizado.
  - Sistema de pausa inteligente: mientras juegas a un emulador, la biblioteca ignora las pulsaciones del mando para evitar conflictos.
- **Lanzamiento Portable desde HDD Externo**:
  - Backend nativo en Rust (`std::process::Command`) que resuelve rutas relativas (`../Emuladores/...`) independientemente de la letra de unidad asignada (`E:`, `D:`, `F:`).
  - Memoria local (`localStorage`) que recuerda la última consola visitada.

---

## 🕹️ Mapeo de Controles

| Acción | Teclado | PlayStation (DualSense / DS4) | Xbox (XInput / Genérico) |
| :--- | :--- | :--- | :--- |
| **Navegar consolas / juegos** | `← / →` ó `A / D` | D-pad `← / →` ó Stick L `← / →` | D-pad `← / →` ó Stick L `← / →` |
| **Ver catálogo de juegos** | `↓` ó `S` | D-pad `↓`, Stick L `↓` ó `□` (Cuadrado) | D-pad `↓`, Stick L `↓` ó `X` |
| **Volver a vista de consolas** | `↑`, `W` ó `ESC` | D-pad `↑`, Stick L `↑` ó `○` (Círculo) | D-pad `↑`, Stick L `↑` ó `B` |
| **Cambio rápido de consola en juegos**| `Q / E` | `L1 / R1` | `LB / RB` |
| **Abrir / Cerrar Información** | `W` (abrir) / `S` (cerrar) | `△` (Triángulo) / `○` (Círculo) | `Y` / `B` |
| **Rotar modelo 3D** | Arrastrar con ratón | Stick Derecho (`R3`) | Stick Derecho (`R3`) |
| **Lanzar emulador / juego** | `Enter` ó `Espacio` | `✕` (Cruz) | `A` |
| **Cerrar aplicación** | Botón `⏻` ó `Alt+F4` | `Share + Options` | `Back + Start` |

---

## 📁 Estructura del Almacenamiento en el HDD

Para garantizar la portabilidad absoluta en cualquier equipo sin instalación previa:

```text
E:\Biblioteca-Videojuegos\
├── App\
│   └── Biblioteca.exe                <-- Ejecutable final compilado con Tauri
├── Emuladores\
│   ├── Citra\                        <-- 3DS (citra-qt.exe)
│   ├── Dolphin GameCube\             <-- GameCube (Dolphin.exe con portable.txt)
│   ├── Dolphin Wii\                  <-- Wii (Dolphin.exe con portable.txt)
│   ├── DuckStation\                  <-- PS1 (duckstation-qt-x64-ReleaseLTCG.exe)
│   ├── Gopher64\                     <-- N64 (gopher64-windows-x86_64.exe)
│   ├── MelonDS\                      <-- DS (melonDS.exe)
│   ├── PCSX2\                        <-- PS2 (pcsx2-qt.exe)
│   ├── PPSSPP\                       <-- PSP (PPSSPPWindows64.exe)
│   ├── RPCS3\                        <-- PS3 (rpcs3.exe)
│   ├── Shad PS4\                     <-- PS4 (shadPS4QtLauncher.exe)
│   └── SkyEmu\                       <-- Game Boy / GBC / GBA (SkyEmu-v5-Windows.exe)
└── Juegos\
    ├── 3DS\
    ├── DS\
    ├── GameBoy\
    ├── GameCube\
    ├── Nintendo 64\
    ├── PC\
    ├── PS1\
    ├── PS2\
    ├── PS3\
    ├── PS4\
    ├── PSP\
    └── Wii\
```

---

## 🛠️ Desarrollo y Compilación

### Requisitos previos
- [Node.js](https://nodejs.org/) (v18 o superior)
- [Rust & Cargo](https://rustup.rs/)
- Build Tools de C++ (MSVC en Windows)

### Ejecución en desarrollo
```bash
npm install
npm run tauri dev
```

### Compilación para producción (.exe)
```bash
npm run tauri build
```
El ejecutable optimizado se generará en:
`src-tauri/target/release/biblioteca-videojuegos-tauri.exe`.

---

## 📄 Licencia

Proyecto personal de preservación de videojuegos y desarrollo de software de emulación.