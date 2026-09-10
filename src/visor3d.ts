import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export class Visor3D {
  private readonly contenedor: HTMLElement;
  private readonly escena: THREE.Scene;
  private readonly camara: THREE.PerspectiveCamera;
  private readonly renderizador: THREE.WebGLRenderer;
  private readonly controles: OrbitControls;
  private modelo?: THREE.Object3D;
  private marcoAnimacion = 0;
  private posicionBaseY = 0;
  private tiempoAnimacion = 0;

  constructor(contenedor: HTMLElement) {
    console.log("Constructor Visor3D iniciado");

    this.contenedor = contenedor;

    this.escena = new THREE.Scene();

    this.camara = new THREE.PerspectiveCamera(
      35,
      contenedor.clientWidth / contenedor.clientHeight,
      0.1,
      100,
    );
    this.camara.position.set(0, 1.1, 4.2);

    this.renderizador = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });

    this.renderizador.setPixelRatio(
      Math.min(window.devicePixelRatio, 2),
    );
    this.renderizador.setSize(
      contenedor.clientWidth,
      contenedor.clientHeight,
    );
    this.renderizador.shadowMap.enabled = true;
    this.renderizador.outputColorSpace = THREE.SRGBColorSpace;

    contenedor.appendChild(this.renderizador.domElement);

    const luzAmbiental = new THREE.HemisphereLight(
      0xaac8ff,
      0x080b12,
      2.4,
    );
    this.escena.add(luzAmbiental);

    const luzPrincipal = new THREE.DirectionalLight(
      0xffffff,
      3.2,
    );
    luzPrincipal.position.set(3, 4, 5);
    luzPrincipal.castShadow = true;
    this.escena.add(luzPrincipal);

    const luzAzul = new THREE.PointLight(
      0x4388ff,
      9,
      8,
    );
    luzAzul.position.set(0, -0.8, 1.5);
    this.escena.add(luzAzul);

    const geometriaHalo = new THREE.CircleGeometry(0.9, 64);

    const materialHalo = new THREE.MeshBasicMaterial({
    color: 0x4388ff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    });

    const halo = new THREE.Mesh(geometriaHalo, materialHalo);
    halo.rotation.x = -Math.PI / 2;
    halo.position.set(0, -1.02, 0);
    this.escena.add(halo);

    this.controles = new OrbitControls(
      this.camara,
      this.renderizador.domElement,
    );
    this.controles.enableDamping = true;
    this.controles.enablePan = false;
    this.controles.minDistance = 2.5;
    this.controles.maxDistance = 6;
    this.controles.minPolarAngle = Math.PI * 0.28;
    this.controles.maxPolarAngle = Math.PI * 0.68;
    this.controles.target.set(0, 0.7, 0);

    window.addEventListener("resize", this.redimensionar);

    this.cargarModelo("/consoles/ps1_2k.glb");
    this.animar();
  }

  private cargarModelo(ruta: string): void {
    const cargador = new GLTFLoader();

    console.log("Iniciando carga del modelo:", ruta);

    cargador.load(
        ruta,
        (resultado) => {
        console.log("Modelo GLB cargado correctamente:", resultado);

        this.modelo = resultado.scene;

        this.modelo.traverse((objeto) => {
            if (objeto instanceof THREE.Mesh) {
            objeto.castShadow = true;
            objeto.receiveShadow = true;
            }
        });

        const caja = new THREE.Box3().setFromObject(this.modelo);
        const centro = caja.getCenter(new THREE.Vector3());
        const tamaño = caja.getSize(new THREE.Vector3());

        this.modelo.position.sub(centro);

        const mayorDimension = Math.max(
            tamaño.x,
            tamaño.y,
            tamaño.z,
        );

        let escala = 1;

        if (mayorDimension > 0) {
            escala = 2 / mayorDimension;
            this.modelo.scale.setScalar(escala);
        }

        const cajaAjustada = new THREE.Box3().setFromObject(this.modelo);
        const centroAjustado = cajaAjustada.getCenter(new THREE.Vector3());
        const tamañoAjustado = cajaAjustada.getSize(new THREE.Vector3());

        const mayorDimensionAjustada = Math.max(
            tamañoAjustado.x,
            tamañoAjustado.y,
            tamañoAjustado.z,
        );

        this.controles.target.set(
            centroAjustado.x,
            centroAjustado.y,
            centroAjustado.z,
        );

        this.camara.position.set(
            0,
            centroAjustado.y + mayorDimensionAjustada * 0.35,
            mayorDimensionAjustada * 2.4,
        );

        this.camara.near = 0.01;
        this.camara.far = 100;
        this.camara.updateProjectionMatrix();

        this.modelo.rotation.y = Math.PI;
        this.escena.add(this.modelo);

        this.posicionBaseY = this.modelo.position.y;

        console.log("Modelo añadido y encuadrado:", {
            centro,
            tamaño,
            escala,
        });
        },
        (progreso) => {
        console.log(
            "Progreso del modelo:",
            progreso.loaded,
            progreso.total,
        );
        },
        (error) => {
        console.error("Error completo cargando el modelo GLB:", error);
        },
    );
    }

  private readonly redimensionar = (): void => {
    const ancho = this.contenedor.clientWidth;
    const alto = this.contenedor.clientHeight;

    if (ancho === 0 || alto === 0) {
      return;
    }

    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
    this.renderizador.setSize(ancho, alto);
  };

  private animar = (): void => {
    this.marcoAnimacion = requestAnimationFrame(this.animar);

    this.tiempoAnimacion += 0.018;

    if (this.modelo) {
        this.modelo.position.y =
        this.posicionBaseY +
        Math.sin(this.tiempoAnimacion) * 0.035;
    }

    this.controles.update();
    this.renderizador.render(this.escena, this.camara);
    };

  destruir(): void {
    cancelAnimationFrame(this.marcoAnimacion);
    window.removeEventListener("resize", this.redimensionar);
    this.controles.dispose();
    this.renderizador.dispose();

    if (this.renderizador.domElement.parentElement === this.contenedor) {
      this.contenedor.removeChild(this.renderizador.domElement);
    }
  }
}