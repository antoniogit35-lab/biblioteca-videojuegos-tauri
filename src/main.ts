import './styles.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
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
  initialRotation?: { x?: number; y?: number; z?: number }; // en grados (0-360)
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
    initialRotation: { x: 12, y: 0 }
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
    initialRotation: { x: 12, y: 0 }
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
    initialRotation: { x: 5, y: 0 }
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
    initialRotation: { x: 5, y: -90 }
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
    initialRotation: { x: 8, y: 0 }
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
    initialRotation: { x: 8, y: 180 }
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
    initialRotation: { x: 12, y: 90 }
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
    initialRotation: { x: 10, y: 0 }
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
    initialRotation: { x: 5, y: -90 }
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
    initialRotation: { x: 12, y: 180 }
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
    initialRotation: { x: 12, y: 0 }
  }
];

let selectedPlatformIndex = 8; // Wii
let selectedGameIndex = 0;
let catalogGames: any[] = [];
let activeMode: 'consoles' | 'games' = 'consoles';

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

function initThreeViewer(container: HTMLElement) {
  if (renderer) {
    cancelAnimationFrame(animationFrameId!);
    renderer.dispose();
    if (renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(renderer.domElement);
    }
  }

  const width = container.clientWidth || 440;
  const height = container.clientHeight || 340;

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

  const dirLight2 = new THREE.DirectionalLight(0x4488ff, 1.4);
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
      <section class="games-section">
        <div class="games-header">
          <div class="games-header-info">
            <span class="cat-label">CATÁLOGO</span>
            <h2 class="cat-title">Juegos de ${platform.name}</h2>
          </div>
          <span class="cat-total">0 Juegos</span>
        </div>
        <div class="empty-games-box">
          <p>Todavía no hay juegos registrados para esta plataforma.</p>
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
    <section class="games-section">
      <div class="games-header">
        <div class="games-header-info">
          <span class="cat-label">CATÁLOGO</span>
          <h2 class="cat-title">Juegos de ${platform.name}</h2>
        </div>
        <span class="cat-total">${games.length} ${games.length === 1 ? 'Juego' : 'Juegos'}</span>
      </div>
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

function renderApp(): void {
  const platform = getPlatform();
  const app = document.querySelector<HTMLDivElement>('#app')!;

  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand">
          <div class="brand-mark">⏻</div>
          <div>
            <p class="brand-title">Biblioteca de Videojuegos</p>
            <p class="brand-subtitle">Preservación personal · HDD externo</p>
          </div>
        </div>
        <div class="topbar-actions">
          <button class="button-secondary" id="info-button">Información</button>
        </div>
      </header>

      <main class="main-content">
        <section class="hero">
          <div class="hero-left">
            <p class="eyebrow">BIBLIOTECA PERSONAL</p>
            <h1 class="hero-title">Tu colección, organizada.</h1>
            <p class="hero-description">Navega con las flechas o haz clic para cambiar de consola. Arrastra con el ratón para rotar el modelo.</p>
          </div>
          <div class="library-status">
            <span class="status-label">JUEGOS REGISTRADOS</span>
            <span class="status-value">${platforms.reduce((acc, p) => acc + p.games, 0)}</span>
          </div>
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

        <!-- Carrusel de Juegos -->
        ${renderGamesCarousel()}
      </main>
    </div>
  `;

  const container = document.getElementById('three-container');
  if (container) {
    initThreeViewer(container);
    loadPlatformModel(platform);
  }

  registerEvents();
}

function registerEvents(): void {
  // Consolas
  document.getElementById('prev-platform-btn')?.addEventListener('click', () => {
    selectedPlatformIndex = (selectedPlatformIndex - 1 + platforms.length) % platforms.length;
    selectedGameIndex = 0;
    renderApp();
  });

  document.getElementById('next-platform-btn')?.addEventListener('click', () => {
    selectedPlatformIndex = (selectedPlatformIndex + 1) % platforms.length;
    selectedGameIndex = 0;
    renderApp();
  });

  document.querySelectorAll<HTMLButtonElement>('.carousel-side-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.platformIndex);
      if (!Number.isNaN(idx)) {
        selectedPlatformIndex = idx;
        selectedGameIndex = 0;
        renderApp();
      }
    });
  });

  // Juegos
  const games = getGamesForCurrentPlatform();
  if (games.length > 0) {
    document.getElementById('prev-game-btn')?.addEventListener('click', () => {
      selectedGameIndex = (selectedGameIndex - 1 + games.length) % games.length;
      renderApp();
    });

    document.getElementById('next-game-btn')?.addEventListener('click', () => {
      selectedGameIndex = (selectedGameIndex + 1) % games.length;
      renderApp();
    });

    document.querySelectorAll<HTMLButtonElement>('.game-slot-side').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.gameIndex);
        if (!Number.isNaN(idx)) {
          selectedGameIndex = idx;
          renderApp();
        }
      });
    });
  }

  // Teclado
  window.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') {
      if (activeMode === 'consoles') {
        selectedPlatformIndex = (selectedPlatformIndex - 1 + platforms.length) % platforms.length;
        selectedGameIndex = 0;
      } else if (games.length > 0) {
        selectedGameIndex = (selectedGameIndex - 1 + games.length) % games.length;
      }
      renderApp();
    } else if (e.key === 'ArrowRight') {
      if (activeMode === 'consoles') {
        selectedPlatformIndex = (selectedPlatformIndex + 1) % platforms.length;
        selectedGameIndex = 0;
      } else if (games.length > 0) {
        selectedGameIndex = (selectedGameIndex + 1) % games.length;
      }
      renderApp();
    } else if (e.key === 'ArrowDown') {
      activeMode = 'games';
    } else if (e.key === 'ArrowUp') {
      activeMode = 'consoles';
    }
  };

  document.getElementById('info-button')?.addEventListener('click', () => {
    window.alert('Preservación personal de videojuegos. Configurado para modo portable en HDD externo.');
  });
}

async function startApp(): Promise<void> {
  try {
    const games = await loadCatalog();
    updatePlatformCounts(games);
    renderApp();
  } catch (error) {
    console.error('Error al iniciar la aplicación:', error);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  void startApp();
});