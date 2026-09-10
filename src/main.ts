import "./styles.css";

type Platform = {
  name: string;
  shortName: string;
  games: number;
  description: string;
  symbol: string;
};

const platforms: Platform[] = [
  {
    name: "PlayStation",
    shortName: "PS1",
    games: 0,
    description:
      "Biblioteca de PlayStation organizada desde el almacenamiento externo.",
    symbol: "PS",
  },
  {
    name: "PlayStation 2",
    shortName: "PS2",
    games: 0,
    description:
      "Juegos de PlayStation 2 preparados para ejecutarse mediante PCSX2.",
    symbol: "2",
  },
  {
    name: "PSP",
    shortName: "PSP",
    games: 0,
    description: "Biblioteca portátil gestionada con PPSSPP.",
    symbol: "P",
  },
  {
    name: "Nintendo 64",
    shortName: "N64",
    games: 0,
    description: "Juegos de Nintendo 64 organizados para Gopher64.",
    symbol: "64",
  },
  {
    name: "GameCube",
    shortName: "GC",
    games: 0,
    description: "Biblioteca de GameCube ejecutada mediante Dolphin.",
    symbol: "GC",
  },
  {
    name: "Wii",
    shortName: "Wii",
    games: 0,
    description: "Juegos de Wii preparados para la instancia portable de Dolphin.",
    symbol: "W",
  },
  {
    name: "PlayStation 3",
    shortName: "PS3",
    games: 0,
    description: "Biblioteca de PlayStation 3 gestionada con RPCS3.",
    symbol: "3",
  },
  {
    name: "PlayStation 4",
    shortName: "PS4",
    games: 0,
    description: "Juegos de PlayStation 4 preparados para shadPS4.",
    symbol: "4",
  },
];

let selectedPlatformIndex = 0;

function getPlatform(): Platform {
  return platforms[selectedPlatformIndex];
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
            <span class="status-label">Estado del proyecto</span>
            <span class="status-value">Configuración inicial</span>
          </div>
        </section>

        <section class="platform-panel">
          <div class="platform-copy">
            <p class="platform-label">Plataforma seleccionada</p>
            <h2 class="platform-name">${platform.name}</h2>
            <p class="platform-description">${platform.description}</p>
            <span class="platform-count">
              ${platform.games} juegos registrados
            </span>
          </div>

          <div class="platform-art" aria-label="${platform.name}">
            ${platform.symbol}
          </div>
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
                    ${item.games} juegos
                  </span>
                </button>
              `,
            )
            .join("")}
        </nav>
      </main>

      <footer class="footer">
        <span>Proyecto de preservación de videojuegos</span>
        <span>Versión de desarrollo</span>
      </footer>
    </div>
  `;

  registerEvents();
}

function registerEvents(): void {
  document.querySelectorAll<HTMLButtonElement>("[data-platform-index]").forEach(
    (button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.platformIndex);

        if (Number.isInteger(index) && platforms[index]) {
          selectedPlatformIndex = index;
          renderApp();
        }
      });
    },
  );

  document
    .querySelector<HTMLButtonElement>("#info-button")
    ?.addEventListener("click", () => {
      window.alert(
        "La pantalla informativa documentará la configuración de los emuladores, el modo portable y las rutas del HDD.",
      );
    });
}

window.addEventListener("DOMContentLoaded", () => {
  renderApp();
});