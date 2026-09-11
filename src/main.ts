import './styles.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { invoke } from '@tauri-apps/api/core';
import { loadCatalog, type GameRecord } from './data/catalogo';

type Platform = {
  name: string;
  shortName: string;
  csvNames: string[];
  games: number;
  description: string;
  symbol: string;
  model: string;
  image: string;
  scaleMultiplier?: number;
  yOffset?: number;
  initialRotation?: { x?: number; y?: number; z?: number };
  infoNotes: string[];
};

const platforms: Platform[] = [
  {
    name: 'PlayStation',
    shortName: 'PS1',
    csvNames: ['PlayStation', 'PS1', 'PSX'],
    games: 0,
    description: 'Biblioteca de PlayStation organizada desde el almacenamiento externo.',
    symbol: 'PS',
    model: '/consoles/ps1_1k.glb',
    image: '/consoles/images/ps1.png',
    scaleMultiplier: 1.1,
    initialRotation: { x: 12, y: 0 },
    infoNotes: [
      'Emulación configurada mediante DuckStation / Mednafen en modo portable.',
      'Imágenes preservadas en formato .bin/.cue y .chd para optimizar almacenamiento sin pérdida.',
      'Soporte nativo para mando digital original y DualShock analógico.'
    ]
  },
  {
    name: 'PlayStation 2',
    shortName: 'PS2',
    csvNames: ['PlayStation 2', 'PS2'],
    games: 0,
    description: 'Juegos de PlayStation 2 preparados para ejecutarse mediante PCSX2.',
    symbol: '2',
    model: '/consoles/ps2_1k.glb',
    image: '/consoles/images/ps2.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 12, y: 0 },
    infoNotes: [
      'Ejecutado a través de instancia portable de PCSX2 (Vulkan backend).',
      'Compatibilidad de dumps en formato .iso y .chd verificados con Redump.',
      'Configuración de tarjetas de memoria virtuales (.ps2) ubicadas dentro del HDD.'
    ]
  },
  {
    name: 'PSP',
    shortName: 'PSP',
    csvNames: ['PSP'],
    games: 0,
    description: 'Biblioteca portátil gestionada con PPSSPP.',
    symbol: 'P',
    model: '/consoles/psp_1k.glb',
    image: '/consoles/images/psp.png',
    scaleMultiplier: 3.3,
    initialRotation: { x: 5, y: 0 },
    infoNotes: [
      'Gestión con PPSSPP portable sin instalación en el sistema anfitrión.',
      'Imágenes .iso organizadas con estructura oficial de UMD.',
      'Soporte completo para texturas HD y escalado de resolución interno.'
    ]
  },
  {
    name: 'Game Boy',
    shortName: 'GB',
    csvNames: ['GameBoy', 'Game Boy Color', 'Game Boy Advance', 'GBC', 'GBA'],
    games: 0,
    description: 'Biblioteca de Game Boy, Game Boy Color y Game Boy Advance gestionada con SkyEmu.',
    symbol: 'GB',
    model: '/consoles/gameboy_1k.glb',
    image: '/consoles/images/gameboy.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 5, y: -90 },
    infoNotes: [
      'Integración unificada con SkyEmu para Game Boy clásico, Color y Advance.',
      'Paletas de color retro y shaders LCD calibrados por defecto.',
      'Soporte de reloj en tiempo real (RTC) para títulos de Pokémon y solares.'
    ]
  },
  {
    name: 'Nintendo DS',
    shortName: 'DS',
    csvNames: ['Nintendo DS', 'DS'],
    games: 0,
    description: 'Juegos de Nintendo DS preparados para melonDS.',
    symbol: 'DS',
    model: '/consoles/ds_1k.glb',
    image: '/consoles/images/ds.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 8, y: 0 },
    infoNotes: [
      'Instancia de melonDS portable configurada con BIOS y firmware oficial.',
      'Layout de doble pantalla adaptable y emulación de puntero táctil con stick derecho o ratón.'
    ]
  },
  {
    name: 'Nintendo 3DS',
    shortName: '3DS',
    csvNames: ['Nintendo 3DS', '3DS'],
    games: 0,
    description: 'Biblioteca de Nintendo 3DS preparada para Citra.',
    symbol: '3',
    model: '/consoles/3ds_1k.glb',
    image: '/consoles/images/3ds.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 8, y: 180 },
    infoNotes: [
      'Biblioteca descifrada (.3ds / .cia) lista para ejecución directa en Citra.',
      'Configuración de shaders en disco para evitar microtirones durante el juego.'
    ]
  },
  {
    name: 'Nintendo 64',
    shortName: 'N64',
    csvNames: ['Nintendo 64', 'N64'],
    games: 0,
    description: 'Juegos de Nintendo 64 organizados para Gopher64.',
    symbol: '64',
    model: '/consoles/n64_1k.glb',
    image: '/consoles/images/n64.png',
    scaleMultiplier: 1.6,
    initialRotation: { x: 12, y: 90 },
    infoNotes: [
      'Ejecutado con Gopher64 para máxima precisión en microcódigo.',
      'Mapeo de botones C adaptado al stick derecho en mandos modernos.',
      'Dumps limpios en formato Big-Endian (.z64) verificados con No-Intro.'
    ]
  },
  {
    name: 'GameCube',
    shortName: 'GC',
    csvNames: ['GameCube', 'Nintendo GameCube'],
    games: 0,
    description: 'Biblioteca de GameCube ejecutada mediante Dolphin.',
    symbol: 'GC',
    model: '/consoles/gamecube_1k.glb',
    image: '/consoles/images/gamecube.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 10, y: 0 },
    infoNotes: [
      'Configuración compartida con Dolphin en modo portable (archivo portable.txt en raíz).',
      'Formato RVZ utilizado para compresión óptima y comprobación de hash.',
      'Mapeo analógico de gatillos L y R con soporte de recorrido completo.'
    ]
  },
  {
    name: 'Wii',
    shortName: 'Wii',
    csvNames: ['Wii'],
    games: 0,
    description: 'Juegos de Wii preparados para la instancia portable de Dolphin.',
    symbol: 'W',
    model: '/consoles/wii_1k.glb',
    image: '/consoles/images/wii.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 5, y: -90 },
    infoNotes: [
      'Rutas configuradas de forma relativa para evitar conflictos con letras de unidad cambiantes en el HDD.',
      'Perfil de control híbrido: soporte para Wiimote real por Bluetooth o emulación completa con DualSense/Xbox.',
      'Archivos guardados en RVZ con particiones de actualización limpiadas.',
      'Para más explicación sobre como crear y modificar perfiles leer el archivo LEEME.txt en la raiz del emulador.'
    ]
  },
  {
    name: 'PlayStation 3',
    shortName: 'PS3',
    csvNames: ['PlayStation 3', 'PS3'],
    games: 0,
    description: 'Biblioteca de PlayStation 3 gestionada con RPCS3.',
    symbol: '3',
    model: '/consoles/ps3_1k.glb',
    image: '/consoles/images/ps3.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 12, y: 180 },
    infoNotes: [
      'Gestión con RPCS3 portable con Firmware oficial instalado en el directorio /dev_flash.',
      'Formato de juegos en carpetas ISO descifradas con archivos .sfo y eboot intactos.',
      'Caché de shaders PPU/SPU precargada para arranques rápidos.'
    ]
  },
  {
    name: 'PlayStation 4',
    shortName: 'PS4',
    csvNames: ['PlayStation 4', 'PS4'],
    games: 0,
    description: 'Juegos de PlayStation 4 preparados para shadPS4.',
    symbol: '4',
    model: '/consoles/ps4_1k.glb',
    image: '/consoles/images/ps4.png',
    scaleMultiplier: 1.0,
    initialRotation: { x: 12, y: 0 },
    infoNotes: [
      'Uso de versiones específicas/legacy de shadPS4 optimizadas para la instalación de paquetes PKG.',
      'Para más información de como instalar juegos en formato .pkg leer el archivo LEEME.txt en la raíz del emulador',
      'Preservación de dumps pkg con parches de compatibilidad de shaders aplicados.',
      'Entorno de ejecución experimental en constante evolución.'
    ]
  }
];

type ViewState = 'consoles' | 'games' | 'info';
type InputMode = 'keyboard' | 'playstation' | 'xbox';

let viewState: ViewState = 'consoles';
let inputMode: InputMode = 'keyboard';
let selectedPlatformIndex = 8;
let selectedGameIndex = 0;
let catalogGames: any[] = [];
let gamepadConnectedName = '';
let currentRenderedPlatformIndex = -1;

// Control de foco de ventana y estado de emulación
let isWindowFocused = true;
let isEmulatorRunning = false;

window.addEventListener('focus', () => {
  isWindowFocused = true;
  isEmulatorRunning = false;
  updateHudOnly();
});

window.addEventListener('blur', () => {
  isWindowFocused = false;
});

window.addEventListener('click', () => {
  isWindowFocused = true;
  isEmulatorRunning = false;
  updateHudOnly();
});

const savedPlatform = localStorage.getItem('last_selected_platform');
if (savedPlatform !== null) {
  const parsed = Number(savedPlatform);
  if (!Number.isNaN(parsed) && parsed >= 0 && parsed < platforms.length) {
    selectedPlatformIndex = parsed;
  }
}

// Variables Three.js
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let renderer: THREE.WebGLRenderer | null = null;
let currentLoadedMesh: THREE.Group | null = null;
let animationFrameId: number | null = null;
let modelPivot: THREE.Group | null = null;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
const modelCache = new Map<string, THREE.Group>();
const gltfLoader = new GLTFLoader();

function getPlatform(): Platform {
  return platforms[selectedPlatformIndex];
}

function normalize(value: string): string {
  return (value || '').trim().toLowerCase();
}

function getGamesForCurrentPlatform(): any[] {
  const platform = getPlatform();
  return catalogGames.filter((game) =>
    platform.csvNames.some((csvName) => normalize(csvName) === normalize(game.plataforma))
  );
}

function updatePlatformCounts(games: any[]): void {
  catalogGames = games;
  for (const platform of platforms) {
    platform.games = games.filter((game) =>
      platform.csvNames.some((csvName) => normalize(csvName) === normalize(game.plataforma))
    ).length;
  }
}

function setPlatform(index: number): void {
  selectedPlatformIndex = (index + platforms.length) % platforms.length;
  selectedGameIndex = 0;
  localStorage.setItem('last_selected_platform', String(selectedPlatformIndex));
  renderApp();
}

async function exitApp(): Promise<void> {
  try {
    await invoke('close_application');
  } catch {
    window.close();
  }
}

async function triggerLaunch(): Promise<void> {
  const platform = getPlatform();
  try {
    isEmulatorRunning = true;
    updateHudOnly();
    const res = await invoke('launch_emulator', { platformKey: platform.shortName });
    console.log(res);
  } catch (error) {
    console.error('Error al lanzar emulador:', error);
    isEmulatorRunning = false;
    updateHudOnly();
  }
}

function initThreeViewer(container: HTMLElement) {
  if (renderer) {
    cancelAnimationFrame(animationFrameId!);
    renderer.dispose();
    if (renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(renderer.domElement);
    }
  }

  const width = container.clientWidth || 440;
  const height = container.clientHeight || 320;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
  camera.position.set(0, 0.4, 3.2);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
  scene.add(ambientLight);

  const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.2);
  dirLight1.position.set(4, 5, 4);
  scene.add(dirLight1);

  const dirLight2 = new THREE.DirectionalLight(0x00d2ff, 1.4);
  dirLight2.position.set(-4, -1, -2);
  scene.add(dirLight2);

  modelPivot = new THREE.Group();
  scene.add(modelPivot);

  renderer.domElement.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging || !modelPivot) return;
    const deltaX = e.clientX - previousMousePosition.x;
    const deltaY = e.clientY - previousMousePosition.y;

    modelPivot.rotation.y += deltaX * 0.01;
    modelPivot.rotation.x += deltaY * 0.01;
    modelPivot.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, modelPivot.rotation.x));

    previousMousePosition = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  const animate = (time: number) => {
    animationFrameId = requestAnimationFrame(animate);
    if (modelPivot && !isDragging) {
      modelPivot.position.y = Math.sin(time * 0.0018) * 0.03;
    }
    renderer?.render(scene!, camera!);
  };
  animate(0);
}

function loadPlatformModel(platform: Platform) {
  if (!modelPivot) return;

  while (modelPivot.children.length > 0) {
    modelPivot.remove(modelPivot.children[0]);
  }
  currentLoadedMesh = null;

  const rot = platform.initialRotation || {};
  const degToRad = THREE.MathUtils.degToRad;

  modelPivot.rotation.set(
    degToRad(rot.x ?? 10),
    degToRad(rot.y ?? 0),
    degToRad(rot.z ?? 0)
  );

  const applyModel = (cloned: THREE.Group) => {
    currentLoadedMesh = cloned;
    if (platform.yOffset) {
      currentLoadedMesh.position.y += platform.yOffset;
    }
    modelPivot!.add(currentLoadedMesh);
  };

  if (modelCache.has(platform.model)) {
    const cached = modelCache.get(platform.model)!.clone(true);
    if (platform.scaleMultiplier) {
      cached.scale.multiplyScalar(platform.scaleMultiplier);
    }
    applyModel(cached);
    return;
  }

  gltfLoader.load(
    platform.model,
    (gltf) => {
      const root = gltf.scene;

      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());

      root.position.sub(center);

      const maxDim = Math.max(size.x, size.y, size.z);
      const targetSize = 2.0;
      const baseScale = maxDim > 0 ? targetSize / maxDim : 1;

      const wrapper = new THREE.Group();
      wrapper.scale.setScalar(baseScale);
      wrapper.add(root);

      modelCache.set(platform.model, wrapper);

      const toRender = wrapper.clone(true);
      if (platform.scaleMultiplier) {
        toRender.scale.multiplyScalar(platform.scaleMultiplier);
      }
      applyModel(toRender);
    },
    undefined,
    (error) => {
      console.warn(`No se pudo cargar el modelo 3D de ${platform.name}:`, error);
    }
  );
}

function renderConsoleCarousel(): string {
  const total = platforms.length;
  const offsets = [-2, -1, 0, 1, 2];

  const itemsHtml = offsets
    .map((offset) => {
      const index = (selectedPlatformIndex + offset + total * 100) % total;
      const p = platforms[index];

      if (offset === 0) {
        return `
          <div class="carousel-slot slot-center">
            <div id="three-container" class="three-viewport"></div>
            <div class="model-glow"></div>
          </div>
        `;
      }

      const distClass = Math.abs(offset) === 1 ? 'slot-side-1' : 'slot-side-2';
      return `
        <button class="carousel-slot ${distClass} carousel-side-btn" data-platform-index="${index}">
          <div class="side-preview-wrapper">
            <img src="${p.image}" alt="${p.name}" class="side-console-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
            <div class="side-console-fallback" style="display:none;">${p.symbol}</div>
          </div>
          <span class="side-console-name">${p.shortName}</span>
        </button>
      `;
    })
    .join('');

  return `
    <div class="console-carousel-wrapper">
      <button class="nav-arrow nav-arrow-left" id="prev-platform-btn" aria-label="Consola anterior">
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.2" fill="none"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>
      <div class="console-carousel-track">
        ${itemsHtml}
      </div>
      <button class="nav-arrow nav-arrow-right" id="next-platform-btn" aria-label="Siguiente consola">
        <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2.2" fill="none"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
    </div>
  `;
}

function resolveCoverPath(portada?: string): string {
  if (!portada || !portada.trim()) return '';
  let clean = portada.trim();

  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return clean;
  }

  if (!clean.startsWith('/')) {
    clean = `/frontpages/${clean}`;
  }

  if (!/\.(png|jpg|jpeg|webp)$/i.test(clean)) {
    clean = `${clean}.png`;
  }

  return clean;
}

function renderGamesCarousel(): string {
  const games = getGamesForCurrentPlatform();
  const platform = getPlatform();

  if (games.length === 0) {
    return `
      <section class="games-section" id="games-section-container">
        <div class="empty-games-box">
          <p>No hay juegos registrados para ${platform.name}.</p>
        </div>
      </section>
    `;
  }

  const total = games.length;
  const range = Math.min(3, Math.floor((total - 1) / 2));
  const offsets: number[] = [];
  for (let o = -range; o <= range; o++) offsets.push(o);

  const cardsHtml = offsets
    .map((offset) => {
      const idx = (selectedGameIndex + offset + total * 100) % total;
      const game = games[idx];
      const coverUrl = resolveCoverPath(game.portada);
      const estadoDump = game.estadodump || game.estado_dump || 'Dump OK';
      const estadoCompat = game.estadocompatibilidad || game.estado_compatibilidad || 'Jugable';

      if (offset === 0) {
        return `
          <div class="game-cover-slot game-slot-center" data-game-index="${idx}">
            <div class="center-game-header">
              <span class="center-game-title">${game.titulo || 'Sin título'}</span>
              <span class="center-game-year">${game.anio || 'Año desconocido'}</span>
            </div>
            <div class="center-game-art">
              ${
                coverUrl
                  ? `<img src="${coverUrl}" alt="${game.titulo}" class="game-cover-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />`
                  : ''
              }
              <div class="cover-fallback" style="${coverUrl ? 'display:none;' : 'display:flex;'}">
                <span>${(game.titulo || '??').substring(0, 2).toUpperCase()}</span>
              </div>
            </div>
            <div class="center-game-details">
              <span class="game-tag tag-dump">${estadoDump}</span>
              <span class="game-tag tag-compat">${estadoCompat}</span>
              ${game.region ? `<span class="game-tag tag-region">${game.region}</span>` : ''}
            </div>
          </div>
        `;
      }

      const dist = Math.abs(offset);
      return `
        <button class="game-cover-slot game-slot-side game-slot-side-${dist}" data-game-index="${idx}" title="${game.titulo}">
          <div class="side-game-art">
            ${
              coverUrl
                ? `<img src="${coverUrl}" alt="${game.titulo}" class="game-cover-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />`
                : ''
            }
            <div class="cover-fallback" style="${coverUrl ? 'display:none;' : 'display:flex;'}">
              <span>${(game.titulo || '??').substring(0, 2).toUpperCase()}</span>
            </div>
          </div>
        </button>
      `;
    })
    .join('');

  return `
    <section class="games-section" id="games-section-container">
      <div class="game-carousel-wrapper">
        <button class="nav-arrow nav-arrow-left" id="prev-game-btn" aria-label="Juego anterior">
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.2" fill="none"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <div class="game-carousel-track">
          ${cardsHtml}
        </div>
        <button class="nav-arrow nav-arrow-right" id="next-game-btn" aria-label="Siguiente juego">
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.2" fill="none"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>
    </section>
  `;
}

function renderHudPrompts(): string {
  if (isEmulatorRunning) {
    return `
      <div class="hud-item" style="color: #00d2ff;"><span class="hud-key" style="border-color: #00d2ff;">ESC</span> Reanudar Control de Biblioteca</div>
    `;
  }

  if (inputMode === 'playstation') {
    if (viewState === 'consoles') {
      return `
        <div class="hud-item"><span class="hud-key">←→</span> / <span class="hud-key">L</span> Navegar</div>
        <div class="hud-item"><span class="hud-key btn-ps-square">□</span> / <span class="hud-key">↓</span> Ver Juegos</div>
        <div class="hud-item"><span class="hud-key btn-ps-triangle">△</span> / <span class="hud-key">↑</span> Información</div>
        <div class="hud-item"><span class="hud-key btn-ps-cross">✕</span> Lanzar Emulador</div>
        <div class="hud-item"><span class="hud-key">R</span> Rotar 3D</div>
      `;
    }
    if (viewState === 'games') {
      return `
        <div class="hud-item"><span class="hud-key">←→</span> / <span class="hud-key">L</span> Navegar Juegos</div>
        <div class="hud-item"><span class="hud-key">L1 / R1</span> Cambiar Consola</div>
        <div class="hud-item"><span class="hud-key btn-ps-circle">○</span> / <span class="hud-key">↑</span> Volver a Consolas</div>
        <div class="hud-item"><span class="hud-key btn-ps-cross">✕</span> Lanzar Juego</div>
      `;
    }
    return `
      <div class="hud-item"><span class="hud-key btn-ps-circle">○</span> / <span class="hud-key">↓</span> Volver</div>
    `;
  }

  if (inputMode === 'xbox') {
    if (viewState === 'consoles') {
      return `
        <div class="hud-item"><span class="hud-key">←→</span> / <span class="hud-key">L</span> Navegar</div>
        <div class="hud-item"><span class="hud-key btn-xbox-x">X</span> / <span class="hud-key">↓</span> Ver Juegos</div>
        <div class="hud-item"><span class="hud-key btn-xbox-y">Y</span> / <span class="hud-key">↑</span> Información</div>
        <div class="hud-item"><span class="hud-key btn-xbox-a">A</span> Lanzar Emulador</div>
        <div class="hud-item"><span class="hud-key">R</span> Rotar 3D</div>
      `;
    }
    if (viewState === 'games') {
      return `
        <div class="hud-item"><span class="hud-key">←→</span> / <span class="hud-key">L</span> Navegar Juegos</div>
        <div class="hud-item"><span class="hud-key">LB / RB</span> Cambiar Consola</div>
        <div class="hud-item"><span class="hud-key btn-xbox-b">B</span> / <span class="hud-key">↑</span> Volver a Consolas</div>
        <div class="hud-item"><span class="hud-key btn-xbox-a">A</span> Lanzar Juego</div>
      `;
    }
    return `
      <div class="hud-item"><span class="hud-key btn-xbox-b">B</span> / <span class="hud-key">↓</span> Volver</div>
    `;
  }

  if (viewState === 'consoles') {
    return `
      <div class="hud-item"><span class="hud-key">A / D</span> ó <span class="hud-key">←→</span> Navegar</div>
      <div class="hud-item"><span class="hud-key">S</span> ó <span class="hud-key">↓</span> Ver Juegos</div>
      <div class="hud-item"><span class="hud-key">W</span> ó <span class="hud-key">↑</span> Información</div>
      <div class="hud-item"><span class="hud-key">ENTER</span> Lanzar Emulador</div>
    `;
  }
  if (viewState === 'games') {
    return `
      <div class="hud-item"><span class="hud-key">A / D</span> ó <span class="hud-key">←→</span> Navegar Juegos</div>
      <div class="hud-item"><span class="hud-key">Q / E</span> Cambiar Consola</div>
      <div class="hud-item"><span class="hud-key">W</span>, <span class="hud-key">↑</span> ó <span class="hud-key">ESC</span> Volver</div>
      <div class="hud-item"><span class="hud-key">ENTER</span> Lanzar Juego</div>
    `;
  }
  return `
    <div class="hud-item"><span class="hud-key">S</span>, <span class="hud-key">↓</span> ó <span class="hud-key">ESC</span> Volver</div>
  `;
}

function updateGamesOnly(): void {
  const gamesContainer = document.getElementById('games-section-container');
  if (gamesContainer) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = renderGamesCarousel();
    const newSection = tempDiv.firstElementChild;
    if (newSection) {
      gamesContainer.replaceWith(newSection);
      registerGameEvents();
    }
  }
}

function updateHudOnly(): void {
  const hudContainer = document.querySelector('.hud-prompts');
  if (hudContainer) {
    hudContainer.innerHTML = renderHudPrompts();
  }
}

function updateViewStateClasses(): void {
  const shell = document.querySelector('.app-shell');
  if (shell) {
    shell.classList.remove('view-consoles', 'view-games', 'view-info');
    shell.classList.add(`view-${viewState}`);
  }
  const infoBtn = document.getElementById('hud-info-btn');
  if (infoBtn) {
    infoBtn.textContent = viewState === 'info' ? 'Volver' : 'Información';
  }
}

function renderApp(): void {
  const platform = getPlatform();
  const app = document.querySelector<HTMLDivElement>('#app')!;
  const viewClass = `view-${viewState}`;
  currentRenderedPlatformIndex = selectedPlatformIndex;

  app.innerHTML = `
    <div class="app-shell ${viewClass}">
      
      <!-- 4 VÉRTICES HUD -->
      <div class="hud-corner corner-top-left">
        <button class="hud-power-btn" id="exit-app-btn" title="Salir de la aplicación">⏻</button>
      </div>

      <div class="hud-corner corner-top-right">
        <button class="hud-info-btn" id="hud-info-btn">${viewState === 'info' ? 'Volver' : 'Información'}</button>
      </div>

      <div class="hud-corner corner-bottom-left">
        <div class="hud-badge-storage">
          <span class="storage-dot"></span>
          <span>PORTABLE HDD</span>
        </div>
      </div>

      <div class="hud-corner corner-bottom-right">
        <div class="hud-counter-box">
          <span class="hud-counter-num">${platforms.reduce((acc, p) => acc + p.games, 0)}</span>
          <span class="hud-counter-txt">JUEGOS</span>
        </div>
      </div>

      <!-- PORTAL CENTRAL -->
      <main class="main-content">
        <section class="hero">
          <p class="eyebrow">BIBLIOTECA PERSONAL</p>
          <h1 class="hero-title">Tu colección, organizada.</h1>
          <p class="hero-description">Navega con las flechas o stick para explorar tus consolas y juegos.</p>
        </section>

        <!-- Carrusel Panorámico de Consolas -->
        <section class="carousel-section">
          ${renderConsoleCarousel()}
          <div class="platform-meta">
            <span class="platform-meta-label">PLATAFORMA SELECCIONADA</span>
            <h2 class="platform-meta-title">${platform.name}</h2>
            <p class="platform-meta-desc">${platform.description}</p>
            <span class="platform-meta-badge">${platform.games} ${platform.games === 1 ? 'juego registrado' : 'juegos registrados'}</span>
          </div>
        </section>

        <!-- Carrusel Desplegable de Juegos -->
        ${renderGamesCarousel()}

        <!-- Panel de Información Específico por Consola -->
        <div class="info-panel">
          <h3>Notas de Preservación</h3>
          <div class="info-platform-sub">${platform.name} · Guía de Emulación</div>
          <ul class="info-notes-list">
            ${platform.infoNotes.map((note) => `<li>${note}</li>`).join('')}
          </ul>
        </div>
      </main>

      <!-- Footer HUD Transparente en suelo reflectante -->
      <footer class="footer-hud">
        <div class="hud-prompts">
          ${renderHudPrompts()}
        </div>
        <div class="gamepad-toast" style="${gamepadConnectedName ? 'display:flex;' : 'display:none;'}">
          <span class="gamepad-dot"></span>
          <span>${gamepadConnectedName}</span>
        </div>
      </footer>
    </div>
  `;

  const container = document.getElementById('three-container');
  if (container) {
    initThreeViewer(container);
    loadPlatformModel(platform);
  }

  registerEvents();
}

function registerGameEvents(): void {
  const games = getGamesForCurrentPlatform();
  if (games.length > 0) {
    document.getElementById('prev-game-btn')?.addEventListener('click', () => {
      selectedGameIndex = (selectedGameIndex - 1 + games.length) % games.length;
      updateGamesOnly();
    });

    document.getElementById('next-game-btn')?.addEventListener('click', () => {
      selectedGameIndex = (selectedGameIndex + 1) % games.length;
      updateGamesOnly();
    });

    document.querySelectorAll<HTMLButtonElement>('.game-slot-side').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.gameIndex);
        if (!Number.isNaN(idx)) {
          selectedGameIndex = idx;
          updateGamesOnly();
        }
      });
    });
  }
}

function registerEvents(): void {
  document.getElementById('exit-app-btn')?.addEventListener('click', () => {
    void exitApp();
  });

  document.getElementById('hud-info-btn')?.addEventListener('click', () => {
    viewState = viewState === 'info' ? 'consoles' : 'info';
    updateViewStateClasses();
    updateHudOnly();
  });

  document.getElementById('prev-platform-btn')?.addEventListener('click', () => {
    setPlatform(selectedPlatformIndex - 1);
  });

  document.getElementById('next-platform-btn')?.addEventListener('click', () => {
    setPlatform(selectedPlatformIndex + 1);
  });

  document.querySelectorAll<HTMLButtonElement>('.carousel-side-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.platformIndex);
      if (!Number.isNaN(idx)) {
        setPlatform(idx);
      }
    });
  });

  registerGameEvents();

  // Teclado
  window.onkeydown = (e) => {
    if (isEmulatorRunning) {
      isEmulatorRunning = false;
      updateHudOnly();
    }

    if (inputMode !== 'keyboard') {
      inputMode = 'keyboard';
      updateHudOnly();
    }

    const key = e.key.toLowerCase();

    if (viewState === 'consoles') {
      if (key === 'arrowleft' || key === 'a') {
        setPlatform(selectedPlatformIndex - 1);
      } else if (key === 'arrowright' || key === 'd') {
        setPlatform(selectedPlatformIndex + 1);
      } else if (key === 'arrowdown' || key === 's') {
        viewState = 'games';
        updateViewStateClasses();
        updateHudOnly();
      } else if (key === 'arrowup' || key === 'w') {
        viewState = 'info';
        updateViewStateClasses();
        updateHudOnly();
      } else if (key === 'enter' || key === ' ') {
        void triggerLaunch();
      }
    } else if (viewState === 'games') {
      const games = getGamesForCurrentPlatform();
      if (key === 'arrowleft' || key === 'a') {
        if (games.length > 0) {
          selectedGameIndex = (selectedGameIndex - 1 + games.length) % games.length;
          updateGamesOnly();
        }
      } else if (key === 'arrowright' || key === 'd') {
        if (games.length > 0) {
          selectedGameIndex = (selectedGameIndex + 1) % games.length;
          updateGamesOnly();
        }
      } else if (key === 'q') {
        setPlatform(selectedPlatformIndex - 1);
      } else if (key === 'e') {
        setPlatform(selectedPlatformIndex + 1);
      } else if (key === 'arrowup' || key === 'w' || key === 'escape') {
        viewState = 'consoles';
        updateViewStateClasses();
        updateHudOnly();
      } else if (key === 'enter' || key === ' ') {
        void triggerLaunch();
      }
    } else if (viewState === 'info') {
      if (key === 'arrowdown' || key === 's' || key === 'escape') {
        viewState = 'consoles';
        updateViewStateClasses();
        updateHudOnly();
      }
    }
  };
}

let lastGamepadActionTime = 0;
const GAMEPAD_COOLDOWN = 200;

function pollGamepads(): void {
  // Pausar completamente lectura si el emulador está corriendo o no hay foco
  if (!isWindowFocused || isEmulatorRunning) {
    requestAnimationFrame(pollGamepads);
    return;
  }

  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  const gp = gamepads[0] || gamepads[1];

  if (gp && gp.connected) {
    const id = gp.id.toLowerCase();
    const isPS = id.includes('dualsense') || id.includes('dualshock') || id.includes('sony') || id.includes('wireless controller');
    const detectedMode: InputMode = isPS ? 'playstation' : 'xbox';

    const hasStickR = Math.abs(gp.axes[2] || 0) > 0.15 || Math.abs(gp.axes[3] || 0) > 0.15;
    const hasStickL = Math.abs(gp.axes[0] || 0) > 0.5 || Math.abs(gp.axes[1] || 0) > 0.5;
    const hasButtons = gp.buttons.some((b) => b.pressed);

    if (hasStickR || hasStickL || hasButtons) {
      if (inputMode !== detectedMode) {
        inputMode = detectedMode;
        gamepadConnectedName = isPS ? 'DualSense / PlayStation' : 'Mando Xbox / Genérico';
        updateHudOnly();
      }
    }

    const rightStickX = gp.axes[2] || 0;
    const rightStickY = gp.axes[3] || 0;
    if (modelPivot && (Math.abs(rightStickX) > 0.15 || Math.abs(rightStickY) > 0.15)) {
      modelPivot.rotation.y += rightStickX * 0.04;
      modelPivot.rotation.x += rightStickY * 0.04;
      modelPivot.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, modelPivot.rotation.x));
    }

    if (gp.buttons[8]?.pressed && gp.buttons[9]?.pressed) {
      void exitApp();
      return;
    }

    const now = performance.now();
    if (now - lastGamepadActionTime > GAMEPAD_COOLDOWN) {
      const dpadLeft = gp.buttons[14]?.pressed || (gp.axes[0] < -0.5);
      const dpadRight = gp.buttons[15]?.pressed || (gp.axes[0] > 0.5);
      const dpadUp = gp.buttons[12]?.pressed || (gp.axes[1] < -0.5);
      const dpadDown = gp.buttons[13]?.pressed || (gp.axes[1] > 0.5);

      const btnA = gp.buttons[0]?.pressed;
      const btnB = gp.buttons[1]?.pressed;
      const btnX = gp.buttons[2]?.pressed;
      const btnY = gp.buttons[3]?.pressed;
      const btnL1 = gp.buttons[4]?.pressed;
      const btnR1 = gp.buttons[5]?.pressed;

      const games = getGamesForCurrentPlatform();

      if (viewState === 'consoles') {
        if (dpadLeft) {
          setPlatform(selectedPlatformIndex - 1);
          lastGamepadActionTime = now;
        } else if (dpadRight) {
          setPlatform(selectedPlatformIndex + 1);
          lastGamepadActionTime = now;
        } else if (dpadDown || btnX) {
          viewState = 'games';
          lastGamepadActionTime = now;
          updateViewStateClasses();
          updateHudOnly();
        } else if (dpadUp || btnY) {
          viewState = 'info';
          lastGamepadActionTime = now;
          updateViewStateClasses();
          updateHudOnly();
        } else if (btnA) {
          void triggerLaunch();
          lastGamepadActionTime = now;
        }
      } else if (viewState === 'games') {
        if (dpadLeft && games.length > 0) {
          selectedGameIndex = (selectedGameIndex - 1 + games.length) % games.length;
          lastGamepadActionTime = now;
          updateGamesOnly();
        } else if (dpadRight && games.length > 0) {
          selectedGameIndex = (selectedGameIndex + 1) % games.length;
          lastGamepadActionTime = now;
          updateGamesOnly();
        } else if (btnL1) {
          setPlatform(selectedPlatformIndex - 1);
          lastGamepadActionTime = now;
        } else if (btnR1) {
          setPlatform(selectedPlatformIndex + 1);
          lastGamepadActionTime = now;
        } else if (dpadUp || btnB) {
          viewState = 'consoles';
          lastGamepadActionTime = now;
          updateViewStateClasses();
          updateHudOnly();
        } else if (btnA) {
          void triggerLaunch();
          lastGamepadActionTime = now;
        }
      } else if (viewState === 'info') {
        if (dpadDown || btnB) {
          viewState = 'consoles';
          lastGamepadActionTime = now;
          updateViewStateClasses();
          updateHudOnly();
        }
      }
    }
  } else if (gamepadConnectedName) {
    gamepadConnectedName = '';
    inputMode = 'keyboard';
    updateHudOnly();
  }

  requestAnimationFrame(pollGamepads);
}

async function startApp(): Promise<void> {
  try {
    const games = await loadCatalog();
    updatePlatformCounts(games);
    renderApp();
    requestAnimationFrame(pollGamepads);
  } catch (error) {
    console.error('Error al iniciar la aplicación:', error);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  void startApp();
});