import "./styles.css";
import { loadCatalog, type GameRecord } from "./data/catalogo";
import { Visor3D } from "./visor3d";

type Platform = {
  name: string;
  shortName: string;
  csvNames: string[];
  games: number;
  description: string;
  symbol: string;
};

const platforms: Platform[] = [
  {
    name: "PlayStation",
    shortName: "PS1",
    csvNames: ["PlayStation", "PS1", "PSX"],
    games: 0,
    description:
      "Biblioteca de PlayStation organizada desde el almacenamiento externo.",
    symbol: "PS",
  },
  {
    name: "PlayStation 2",
    shortName: "PS2",
    csvNames: ["PlayStation 2", "PS2"],
    games: 0,
    description:
      "Juegos de PlayStation 2 preparados para ejecutarse mediante PCSX2.",
    symbol: "2",
  },
  {
    name: "PSP",
    shortName: "PSP",
    csvNames: ["PSP"],
    games: 0,
    description: "Biblioteca portátil gestionada con PPSSPP.",
    symbol: "P",
  },
    {
    name: "Game Boy",
    shortName: "GB",
    csvNames: ["GameBoy", "Game Boy Color", "Game Boy Advance", "GBC", "GBA"],
    games: 0,
    description:
      "Biblioteca de Game Boy, Game Boy Color y Game Boy Advance gestionada con SkyEmu.",
    symbol: "GB",
  },
  {
    name: "Nintendo DS",
    shortName: "DS",
    csvNames: ["Nintendo DS", "DS"],
    games: 0,
    description: "Juegos de Nintendo DS preparados para melonDS.",
    symbol: "DS",
  },
  {
    name: "Nintendo 3DS",
    shortName: "3DS",
    csvNames: ["Nintendo 3DS", "3DS"],
    games: 0,
    description: "Biblioteca de Nintendo 3DS preparada para Citra.",
    symbol: "3",
  },
  {
    name: "Nintendo 64",
    shortName: "N64",
    csvNames: ["Nintendo 64", "N64"],
    games: 0,
    description: "Juegos de Nintendo 64 organizados para Gopher64.",
    symbol: "64",
  },
  {
    name: "GameCube",
    shortName: "GC",
    csvNames: ["GameCube", "Nintendo GameCube"],
    games: 0,
    description: "Biblioteca de GameCube ejecutada mediante Dolphin.",
    symbol: "GC",
  },
  {
    name: "Wii",
    shortName: "Wii",
    csvNames: ["Wii"],
    games: 0,
    description:
      "Juegos de Wii preparados para la instancia portable de Dolphin.",
    symbol: "W",
  },
  {
    name: "PlayStation 3",
    shortName: "PS3",
    csvNames: ["PlayStation 3", "PS3"],
    games: 0,
    description: "Biblioteca de PlayStation 3 gestionada con RPCS3.",
    symbol: "3",
  },
  {
    name: "PlayStation 4",
    shortName: "PS4",
    csvNames: ["PlayStation 4", "PS4"],
    games: 0,
    description: "Juegos de PlayStation 4 preparados para shadPS4.",
    symbol: "4",
  },
];

let selectedPlatformIndex = 0;
let catalogGames: GameRecord[] = [];
let visor3d: Visor3D | null = null;

function getPlatform(): Platform {
  return platforms[selectedPlatformIndex];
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

function renderLoading(): void {
  document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
    <div class="app-shell">
      <main class="main-content">
        <section class="hero">
          <div>
            <p class="eyebrow">Biblioteca personal</p>
            <h1 class="hero-title">Cargando catálogo…</h1>
            <p class="hero-description">
              Estamos leyendo los datos de la biblioteca.
            </p>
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

        <button class="launch-button" disabled>
          Lanzar próximamente
        </button>
      </div>
    </article>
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
          <button class="button-secondary" id="info-button">
            Información
          </button>
        </div>
      </header>

      <main class="main-content">
        <section class="hero">
          <div>
            <p class="eyebrow">Biblioteca personal</p>
            <h1 class="hero-title">Tu colección, organizada.</h1>
            <p class="hero-description">
              Accede a tus plataformas, juegos y emuladores desde una única
              aplicación portable.
            </p>
          </div>

          <div class="library-status">
            <span class="status-label">Juegos registrados</span>
            <span class="status-value">
              ${platforms.reduce((total, item) => total + item.games, 0)}
            </span>
          </div>
        </section>

        <section class="platform-panel">
          <div class="platform-copy">
            <p class="platform-label">Plataforma seleccionada</p>
            <h2 class="platform-name">${platform.name}</h2>
            <p class="platform-description">${platform.description}</p>
            <span class="platform-count">
              ${platform.games} ${
                platform.games === 1 ? "juego registrado" : "juegos registrados"
              }
            </span>
          </div>

          <div 
            id="visor-3d"
            class="platform-art"
            aria-label="Modelo 3D de ${platform.name}"
          ></div>
        </section>

        <nav class="platform-selector" aria-label="Plataformas">
          ${platforms
            .map(
              (item, index) => `
                <button
                  class="platform-button ${
                    index === selectedPlatformIndex ? "is-active" : ""
                  }"
                  data-platform-index="${index}"
                >
                  <span class="platform-button-name">${item.shortName}</span>
                  <span class="platform-button-count">
                    ${item.games} ${
                      item.games === 1 ? "juego" : "juegos"
                    }
                  </span>
                </button>
              `,
            )
            .join("")}
        </nav>

        ${renderGameList(platform)}
      </main>

      <footer class="footer">
        <span>Proyecto de preservación de videojuegos</span>
        <span>Versión de desarrollo</span>
      </footer>
    </div>
  `;

  visor3d?.destruir();

  const contenedorVisor =
    document.querySelector<HTMLElement>("#visor-3d");

  console.log("Contenedor del visor:", contenedorVisor);

  if (contenedorVisor) {
    visor3d = new Visor3D(contenedorVisor);
    console.log("Visor 3D creado");
  }

  registerEvents();
}

function registerEvents(): void {
  document
    .querySelectorAll<HTMLButtonElement>("[data-platform-index]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.platformIndex);

        if (Number.isInteger(index) && platforms[index]) {
          selectedPlatformIndex = index;
          renderApp();
        }
      });
    });

  document
    .querySelector<HTMLButtonElement>("#info-button")
    ?.addEventListener("click", () => {
      window.alert(
        "La pantalla informativa documentará la configuración de los emuladores, el modo portable y las rutas del HDD.",
      );
    });
}

async function startApp(): Promise<void> {
  renderLoading();

  try {
    const games = await loadCatalog();
    updatePlatformCounts(games);
    renderApp();
  } catch (error) {
    console.error(error);
    renderError(error);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  void startApp();
});