import Papa from "papaparse";
import csvUrl from "./catalogo_videojuegos.csv?url";

export type GameRecord = {
  id: string;
  titulo: string;
  anio: string;
  plataforma: string;
  portada: string;
  tipo_soporte: string;
  num_discos: string;
  disco_indice: string;
  region: string;
  estado_soporte: string;
  dumpeado: string;
  estado_dump: string;
  fecha_dump: string;
  tamano_bytes: string;
  hash_verificado: string;
  hash_sha256: string;
  emulador_probado: string;
  estado_compatibilidad: string;
  notas: string;
};

export async function loadCatalog(): Promise<GameRecord[]> {
  const response = await fetch(csvUrl);

  if (!response.ok) {
    throw new Error(`No se pudo cargar el catálogo: ${response.status}`);
  }

  const csvText = await response.text();

  const result = Papa.parse<GameRecord>(csvText, {
    header: true,
    delimiter: ";",
    skipEmptyLines: true,
  });

  if (result.errors.length > 0) {
    console.warn("Avisos al leer el catálogo:", result.errors);
  }

  return result.data as GameRecord[];
}