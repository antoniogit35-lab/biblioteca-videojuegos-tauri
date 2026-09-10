import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export type ModelTransform = {
  rotationY?: number;
  rotationX?: number;
  rotationZ?: number;
  scaleMultiplier?: number;
  offsetY?: number;
};

const modelCache = new Map<string, THREE.Group>();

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
  private currentModelPath = "";

  constructor(
    contenedor: HTMLElement,
    rutaModeloInicial: string,
    transformInicial?: ModelTransform,
  ) {
    this.contenedor = contenedor;

    this.escena = new THREE.Scene();

    this.camara = new THREE.PerspectiveCamera(
      35,
      contenedor.clientWidth / (contenedor.clientHeight || 1),
      0.1,
      100,
    );
    this.camara.position.set(0, 1.1, 4.2);

    this.renderizador = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });

    this.renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderizador.setSize(
      contenedor.clientWidth,
      contenedor.clientHeight,
    );
    this.renderizador.shadowMap.enabled = false; // Desactivar sombras pesadas
    this.renderizador.outputColorSpace = THREE.SRGBColorSpace;

    contenedor.appendChild(this.renderizador.domElement);

    const luzAmbiental = new THREE.HemisphereLight(0xaac8ff, 0x080b12, 2.4);
    this.escena.add(luzAmbiental);

    const luzPrincipal = new THREE.DirectionalLight(0xffffff, 3.2);
    luzPrincipal.position.set(3, 4, 5);
    this.escena.add(luzPrincipal);

    const luzAzul = new THREE.PointLight(0x4388ff, 8, 8);
    luzAzul.position.set(0, -0.8, 1.5);
    this.escena.add(luzAzul);

    this.controles = new OrbitControls(
      this.camara,
      this.renderizador.domElement,
    );
    this.controles.enableDamping = true;
    this.controles.enablePan = false;
    this.controles.minDistance = 2.0;
    this.controles.maxDistance = 6.0;
    this.controles.minPolarAngle = Math.PI * 0.25;
    this.controles.maxPolarAngle = Math.PI * 0.70;
    this.controles.target.set(0, 0, 0);

    window.addEventListener("resize", this.redimensionar);

    this.cargarModelo(rutaModeloInicial, transformInicial);
    this.animar();
  }

  public cambiarModelo(nuevaRuta: string, transform?: ModelTransform): void {
    if (this.currentModelPath === nuevaRuta && this.modelo) return;

    if (this.modelo) {
      this.escena.remove(this.modelo);
      this.modelo = undefined;
    }
    this.cargarModelo(nuevaRuta, transform);
  }

  private aplicarTransformaciones(
    group: THREE.Group,
    transform?: ModelTransform,
  ): void {
    const caja = new THREE.Box3().setFromObject(group);
    const centro = caja.getCenter(new THREE.Vector3());
    const tamaño = caja.getSize(new THREE.Vector3());

    group.position.sub(centro);

    const mayorDimension = Math.max(tamaño.x, tamaño.y, tamaño.z);

    let escala = 1;
    if (mayorDimension > 0) {
      const multiplicador = transform?.scaleMultiplier ?? 1.0;
      escala = (2 / mayorDimension) * multiplicador;
      group.scale.setScalar(escala);
    }

    const cajaAjustada = new THREE.Box3().setFromObject(group);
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

    group.rotation.x = transform?.rotationX !== undefined ? transform.rotationX : 0;
    group.rotation.y = transform?.rotationY !== undefined ? transform.rotationY : 0;
    group.rotation.z = transform?.rotationZ !== undefined ? transform.rotationZ : 0;

    if (transform?.offsetY) {
      group.position.y += transform.offsetY;
    }

    this.escena.add(group);
    this.modelo = group;
    this.posicionBaseY = group.position.y;
  }

  private cargarModelo(ruta: string, transform?: ModelTransform): void {
    this.currentModelPath = ruta;

    if (modelCache.has(ruta)) {
      const cachedScene = modelCache.get(ruta)!.clone(true);
      this.aplicarTransformaciones(cachedScene, transform);
      return;
    }

    const cargador = new GLTFLoader();

    cargador.load(
      ruta,
      (resultado) => {
        modelCache.set(ruta, resultado.scene);

        if (this.currentModelPath === ruta) {
          const clon = resultado.scene.clone(true);
          this.aplicarTransformaciones(clon, transform);
        }
      },
      undefined,
      (error) => {
        console.error("Error al cargar modelo:", error);
      },
    );
  }

  private readonly redimensionar = (): void => {
    const ancho = this.contenedor.clientWidth;
    const alto = this.contenedor.clientHeight;

    if (ancho === 0 || alto === 0) return;

    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
    this.renderizador.setSize(ancho, alto);
  };

  private animar = (): void => {
    this.marcoAnimacion = requestAnimationFrame(this.animar);

    this.tiempoAnimacion += 0.018;
    if (this.modelo) {
      this.modelo.position.y =
        this.posicionBaseY + Math.sin(this.tiempoAnimacion) * 0.035;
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