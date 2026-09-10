import "./styles.css";
import { loadCatalog, type GameRecord } from "./data/catalogo";
import { Visor3D, type ModelTransform } from "./visor3d";

type Platform = {
  name: string;
  shortName: string;
  csvNames: string[];
  games: number;
  description: string;
  symbol: string;
  modelPath: string;
  imagePath: string;
  transform?: ModelTransform;
};

const platforms: Platform[] = [
  {
    name: "PlayStation",
    shortName: "PS1",
    csvNames: ["PlayStation", "PS1", "PSX"],
    games: 0,
    description: "Biblioteca de PlayStation organizada desde el almacenamiento externo.",
    symbol: "PS",
    modelPath: "/consoles/ps1_1k.glb",
    imagePath: "/consoles/images/ps1.png",
    transform: { rotationY: Math.PI },
  },
  {
    name: "PlayStation 2",
    shortName: "PS2",
    csvNames: ["PlayStation 2", "PS2"],
    games: 0,
    description: "Juegos de PlayStation 2 preparados para ejecutarse mediante PCSX2.",
    symbol: "2",
    modelPath: "/consoles/ps2_1k.glb",
    imagePath: "/consoles/images/ps2.png",
    transform: { rotationY: 0 },
  },
  {
    name: "PSP",
    shortName: "PSP",
    csvNames: ["PSP"],
    games: 0,
    description: "Biblioteca portátil gestionada con PPSSPP.",
    symbol: "P",
    modelPath: "/consoles/psp_1k.glb",
    imagePath: "/consoles/images/psp.png",
    transform: {
      rotationY: 0,
      scaleMultiplier: 3.6,
    },
  },
  {
    name: "Game Boy",
    shortName: "GB",
    csvNames: ["GameBoy", "Game Boy Color", "Game Boy Advance", "GBC", "GBA"],
    games: 0,
    description: "Biblioteca de Game Boy, Game Boy Color y Game Boy Advance gestionada con SkyEmu.",
    symbol: "GB",
    modelPath: "/consoles/gameboy_1k.glb",
    imagePath: "/consoles/images/gameboy.png",
    transform: { rotationY: -Math.PI / 2 },
  },
  {
    name: "Nintendo DS",
    shortName: "DS",
    csvNames: ["Nintendo DS", "DS"],
    games: 0,
    description: "Juegos de Nintendo DS preparados para melonDS.",
    symbol: "DS",
    modelPath: "/consoles/ds_1k.glb",
    imagePath: "/consoles/images/ds.png",
    transform: {
      rotationY: Math.PI,
      scaleMultiplier: 1.05,
    },
  },
  {
    name: "Nintendo 3DS",
    shortName: "3DS",
    csvNames: ["Nintendo 3DS", "3DS"],
    games: 0,
    description: "Biblioteca de Nintendo 3DS preparada para Citra.",
    symbol: "3",
    modelPath: "/consoles/3ds_1k.glb",
    imagePath: "/consoles/images/3ds.png",
    transform: {
      rotationY: Math.PI,
      scaleMultiplier: 1.25,
    },
  },
  {
    name: "Nintendo 64",
    shortName: "N64",
    csvNames: ["Nintendo 64", "N64"],
    games: 0,
    description: "Juegos de Nintendo 64 organizados para Gopher64.",
    symbol: "64",
    modelPath: "/consoles/n64_1k.glb",
    imagePath: "/consoles/images/n64.png",
    transform: {
      rotationY: Math.PI / 2,
      scaleMultiplier: 3.5,
    },
  },
  {
    name: "GameCube",
    shortName: "GC",
    csvNames: ["GameCube", "Nintendo GameCube"],
    games: 0,
    description: "Biblioteca de GameCube ejecutada mediante Dolphin.",
    symbol: "GC",
    modelPath: "/consoles/gamecube_1k.glb",
    imagePath: "/consoles/images/gamecube.png",
  },
  {
    name: "Wii",
    shortName: "Wii",
    csvNames: ["Wii"],
    games: 0,
    description: "Juegos de Wii preparados para la instancia portable de Dolphin.",
    symbol: "W",
    modelPath: "/consoles/wii_1k.glb",
    imagePath: "/consoles/images/wii.png",
    transform: { rotationY: -Math.PI / 2 },
  },
  {
    name: "PlayStation 3",
    shortName: "PS3",
    csvNames: ["PlayStation 3", "PS3"],
    games: 0,
    description: "Biblioteca de PlayStation 3 gestionada con RPCS3.",
    symbol: "3",
    modelPath: "/consoles/ps3_1k.glb",
    imagePath: "/consoles/images/ps3.png",
    transform: { rotationY: Math.PI },
  },
  {
    name: "PlayStation 4",
    shortName: "PS4",
    csvNames: ["PlayStation 4", "PS4"],
    games: 0,
    description: "Juegos de PlayStation 4 preparados para shadPS4.",
    symbol: "4",
    modelPath: "/consoles/ps4_1k.glb",
    imagePath: "/consoles/images/ps4.png",
  },
];

let selectedPlatformIndex = 0;
let catalogGames: GameRecord[] = [];
let visor3d: Visor3D | null = null;
let gamepadLoopId: number | null = null;
let lastGamepadNavTime = 0;

function getPlatform(index: number = selectedPlatformIndex): Platform {
  const total = platforms.length;
  const wrappedIndex = ((index % total) + total) % total;
  return platforms[wrappedIndex];
}

function getPlatformIndex(offset: number): number {
  const total = platforms.length;
  return ((selectedPlatformIndex + offset) % total + total) % total;
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase();
}

function updatePlatformCounts(games: GameRecord[]): void {
  catalogGames = games;

  for (const platform of platforms) {
    platform.games = games.filter((game) =>
      platform.csvNames.some(
        (csvName) => normalize(csvName) === normalize(game.plataforma),
      ),
    ).length;
  }
}

function changePlatform(direction: 1 | -1): void {
  selectedPlatformIndex = getPlatformIndex(direction);
  updatePlatformView();
}

function selectPlatformIndex(index: number): void {
  if (index !== selectedPlatformIndex && platforms[index]) {
    selectedPlatformIndex = index;
    updatePlatformView();
  }
}

function renderSideCardContent(plat: Platform): string {
  return `
    <div class="carousel-card-inner">
      <div class="carousel-thumb-container">
        <img 
          class="carousel-thumb-img" 
          src="${plat.imagePath}" 
          alt="${plat.name}" 
          onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
        />
        <span class="carousel-symbol-fallback" style="display: none;">${plat.symbol}</span>
      </div>
      <span class="carousel-name">${plat.shortName}</span>
      <div class="carousel-side-glow"></div>
    </div>
  `;
}

function updatePlatformView(): void {
  const platform = getPlatform();

  // 1. Cambiar modelo 3D central
  visor3d?.cambiarModelo(platform.modelPath, platform.transform);

  // 2. Actualizar tarjetas laterales
  const offsets = [-2, -1, 1, 2];
  offsets.forEach((offset) => {
    const idx = getPlatformIndex(offset);
    const plat = platforms[idx];
    const btn = document.querySelector<HTMLButtonElement>(
      `.carousel-slot-pos-${offset}`,
    );
    if (btn) {
      btn.dataset.platformIndex = String(idx);
      btn.setAttribute("aria-label", `Seleccionar ${plat.name}`);
      btn.innerHTML = renderSideCardContent(plat);
    }
  });

  // 3. Metadatos
  const metaName = document.querySelector<HTMLElement>(".platform-name");
  const metaDesc = document.querySelector<HTMLElement>(".platform-description");
  const metaCount = document.querySelector<HTMLElement>(".platform-count");

  if (metaName) metaName.textContent = platform.name;
  if (metaDesc) metaDesc.textContent = platform.description;
  if (metaCount) {
    metaCount.textContent = `${platform.games} ${
      platform.games === 1 ? "juego registrado" : "juegos registrados"
    }`;
  }

  // 4. Lista de juegos
  const gamesContainer = document.querySelector<HTMLElement>("#games-list-container");
  if (gamesContainer) {
    gamesContainer.innerHTML = renderGameList(platform);
  }
}

function renderLoading(): void {
  document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
    <div class="app-shell">
      <main class="main-content">
        <section class="hero">
          <div>
            <p class="eyebrow">Biblioteca personal</p>
            <h1 class="hero-title">Cargando catálogo…</h1>
            <p class="hero-description">Estamos leyendo los datos de la biblioteca.</p>
          </div>
        </section>
      </main>
    </div>
  `;
}

function renderError(error: unknown): void {
  const message = error instanceof Error ? error.message : "Error desconocido";

  document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
    <div class="app-shell">
      <main class="main-content">
        <section class="hero">
          <div>
            <p class="eyebrow">Error de catálogo</p>
            <h1 class="hero-title">No se pudo cargar la biblioteca.</h1>
            <p class="hero-description">${message}</p>
          </div>
        </section>
      </main>
    </div>
  `;
}

function renderGameList(platform: Platform): string {
  const games = catalogGames.filter((game) =>
    platform.csvNames.some(
      (csvName) => normalize(csvName) === normalize(game.plataforma),
    ),
  );

  if (games.length === 0) {
    return `
      <section class="games-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Catálogo</p>
            <h2>Sin juegos registrados</h2>
          </div>
        </div>
        <div class="empty-state">
          Todavía no hay juegos de esta plataforma en el catálogo.
        </div>
      </section>
    `;
  }

  return `
    <section class="games-section">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Catálogo</p>
          <h2>Juegos de ${platform.name}</h2>
        </div>
        <span class="games-total">${games.length} juegos</span>
      </div>
      <div class="games-grid">
        ${games.map(renderGameCard).join("")}
      </div>
    </section>
  `;
}

function renderGameCard(game: GameRecord): string {
  const cover = game.portada?.trim();

  return `
    <article class="game-card">
      <div class="game-cover">
        ${
          cover
            ? `<img src="${cover}" alt="Portada de ${game.titulo}" />`
            : `<span class="cover-placeholder">Sin portada</span>`
        }
      </div>
      <div class="game-card-content">
        <h3>${game.titulo}</h3>
        <p>${game.anio || "Año desconocido"}</p>
        <div class="game-status-row">
          <span>${game.estado_dump || "Estado no indicado"}</span>
          <span>${game.estado_compatibilidad || "Compatibilidad no indicada"}</span>
        </div>
        <button class="launch-button" disabled>Lanzar próximamente</button>
      </div>
    </article>
  `;
}

function renderCarousel(): string {
  const offsets = [-2, -1, 0, 1, 2];

  const itemsHtml = offsets
    .map((offset) => {
      const idx = getPlatformIndex(offset);
      const plat = platforms[idx];
      const isCenter = offset === 0;

      if (isCenter) {
        return `
          <div class="carousel-slot carousel-slot-center" data-slot="0">
            <div id="visor-3d" class="visor-3d" aria-label="Modelo 3D de ${plat.name}"></div>
            <div class="carousel-glow-base"></div>
          </div>
        `;
      }

      return `
        <button 
          type="button" 
          class="carousel-slot carousel-slot-side carousel-slot-pos-${offset}" 
          data-platform-index="${idx}"
          aria-label="Seleccionar ${plat.name}"
        >
          ${renderSideCardContent(plat)}
        </button>
      `;
    })
    .join("");

  return `
    <section class="carousel-container" aria-label="Carrusel de consolas">
      <div class="carousel-nav-controls">
        <button class="carousel-nav-btn" id="carousel-prev" aria-label="Plataforma anterior">‹</button>
        <button class="carousel-nav-btn" id="carousel-next" aria-label="Siguiente plataforma">›</button>
      </div>
      <div class="carousel-track">
        ${itemsHtml}
      </div>
    </section>
  `;
}

function renderApp(): void {
  const platform = getPlatform();

  document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand">
          <div class="brand-mark">◎</div>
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
          <div>
            <p class="eyebrow">Biblioteca personal</p>
            <h1 class="hero-title">Tu colección, organizada.</h1>
            <p class="hero-description">
              Navega con las flechas o stick para cambiar de consola. Arrastra con el ratón para rotar el modelo.
            </p>
          </div>
          <div class="library-status">
            <span class="status-label">Juegos registrados</span>
            <span class="status-value">
              ${platforms.reduce((total, item) => total + item.games, 0)}
            </span>
          </div>
        </section>

        <section class="stage-section">
          ${renderCarousel()}

          <div class="platform-meta-box">
            <p class="platform-label">Plataforma seleccionada</p>
            <h2 class="platform-name">${platform.name}</h2>
            <p class="platform-description">${platform.description}</p>
            <span class="platform-count">
              ${platform.games} ${
                platform.games === 1 ? "juego registrado" : "juegos registrados"
              }
            </span>
          </div>
        </section>

        <div id="games-list-container">
          ${renderGameList(platform)}
        </div>
      </main>

      <footer class="footer">
        <span>Proyecto de preservación de videojuegos</span>
        <span>Versión de desarrollo</span>
      </footer>
    </div>
  `;

  visor3d?.destruir();

  const contenedorVisor = document.querySelector<HTMLElement>("#visor-3d");
  if (contenedorVisor) {
    visor3d = new Visor3D(
      contenedorVisor,
      platform.modelPath,
      platform.transform,
    );
  }

  registerEvents();
}

function registerEvents(): void {
  document
    .querySelectorAll<HTMLButtonElement>(".carousel-slot-side")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.platformIndex);
        if (Number.isInteger(index) && platforms[index]) {
          selectPlatformIndex(index);
        }
      });
    });

  document
    .querySelector<HTMLButtonElement>("#carousel-prev")
    ?.addEventListener("click", () => changePlatform(-1));

  document
    .querySelector<HTMLButtonElement>("#carousel-next")
    ?.addEventListener("click", () => changePlatform(1));

  document
    .querySelector<HTMLButtonElement>("#info-button")
    ?.addEventListener("click", () => {
      window.alert(
        "La pantalla informativa documentará la configuración de los emuladores, el modo portable y las rutas del HDD.",
      );
    });
}

window.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "ArrowLeft") {
    changePlatform(-1);
  } else if (e.key === "ArrowRight") {
    changePlatform(1);
  }
});

function startGamepadLoop(): void {
  if (gamepadLoopId !== null) return;

  const pollGamepad = () => {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = gamepads[0] || gamepads[1];

    if (gp) {
      const now = performance.now();
      const COOLDOWN_MS = 250;

      const dpadLeft = gp.buttons[14]?.pressed;
      const dpadRight = gp.buttons[15]?.pressed;
      const stickX = gp.axes[0] ?? 0;

      if (now - lastGamepadNavTime > COOLDOWN_MS) {
        if (dpadLeft || stickX < -0.55) {
          changePlatform(-1);
          lastGamepadNavTime = now;
        } else if (dpadRight || stickX > 0.55) {
          changePlatform(1);
          lastGamepadNavTime = now;
        }
      }
    }

    gamepadLoopId = requestAnimationFrame(pollGamepad);
  };

  gamepadLoopId = requestAnimationFrame(pollGamepad);
}

async function startApp(): Promise<void> {
  renderLoading();

  try {
    const games = await loadCatalog();
    updatePlatformCounts(games);
    renderApp();
    startGamepadLoop();
  } catch (error) {
    console.error(error);
    renderError(error);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  void startApp();
});