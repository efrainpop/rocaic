// ============================================================
// INMUEBLES DE ROCA — edita este archivo para publicar inmuebles
// ============================================================
// Cómo reemplazar los ejemplos por inmuebles reales de Google Drive:
// 1. Descarga las fotos del inmueble desde tu carpeta de Drive.
// 2. Guárdalas en la carpeta  img/inmuebles/  con nombres cortos,
//    sin espacios ni tildes. Ejemplo: img/inmuebles/casa-norte-1.jpg
// 3. Copia un bloque { ... } de abajo, pégalo en la lista y cambia
//    los datos: título, operación, tipo, zona, precio y fotos.
// 4. Borra los inmuebles marcados como EJEMPLO cuando ya tengas
//    los reales, para que no se vean en la página.
//
// Campos:
// - id: texto único, sin espacios (se usa en el enlace ?inmueble=id)
// - titulo: nombre visible del inmueble
// - operacion: "venta" o "arriendo"
// - tipo: "casa", "apartamento", "local" o "lote"
// - zona: barrio o sector de Popayán
// - precio: número en pesos COP, sin puntos ni comas (o null si
//   prefieres mostrar «Precio por confirmar»)
// - habitaciones, banos, area: números (area en m²; usa null si
//   no aplica, por ejemplo en un lote)
// - descripcion: texto corto del inmueble
// - fotos: lista de rutas de fotos; la primera es la portada
// - destacado: true para mostrarlo primero
// - estado: "disponible" u otro texto, por ejemplo "arrendado"
// ============================================================

const INMUEBLES = [
  // EJEMPLO 1 — reemplazar por un inmueble real
  {
    id: "ejemplo-casa-arriendo",
    titulo: "Ejemplo: Casa en arriendo",
    operacion: "arriendo",
    tipo: "casa",
    zona: "Zona por confirmar",
    precio: 1500000,
    habitaciones: 3,
    banos: 2,
    area: 120,
    descripcion: "Inmueble de ejemplo para ver cómo se verá la ficha. Reemplázalo por una casa real con sus fotos de Google Drive.",
    fotos: ["img/foto-pendiente-casa.webp"],
    destacado: true,
    estado: "disponible"
  },
  // EJEMPLO 2 — reemplazar por un inmueble real
  {
    id: "ejemplo-apartamento-venta",
    titulo: "Ejemplo: Apartamento en venta",
    operacion: "venta",
    tipo: "apartamento",
    zona: "Zona por confirmar",
    precio: 280000000,
    habitaciones: 3,
    banos: 2,
    area: 85,
    descripcion: "Inmueble de ejemplo para ver cómo se verá la ficha. Reemplázalo por un apartamento real con sus fotos de Google Drive.",
    fotos: ["img/foto-pendiente-apartamento.webp"],
    destacado: true,
    estado: "disponible"
  },
  // EJEMPLO 3 — reemplazar por un inmueble real
  {
    id: "ejemplo-apartamento-arriendo",
    titulo: "Ejemplo: Apartamento en arriendo",
    operacion: "arriendo",
    tipo: "apartamento",
    zona: "Zona por confirmar",
    precio: 1100000,
    habitaciones: 2,
    banos: 1,
    area: 62,
    descripcion: "Inmueble de ejemplo para ver cómo se verá la ficha. Reemplázalo por un apartamento real con sus fotos de Google Drive.",
    fotos: ["img/foto-pendiente-apartamento.webp"],
    destacado: false,
    estado: "disponible"
  },
  // EJEMPLO 4 — reemplazar por un inmueble real
  {
    id: "ejemplo-casa-venta",
    titulo: "Ejemplo: Casa en venta",
    operacion: "venta",
    tipo: "casa",
    zona: "Zona por confirmar",
    precio: 450000000,
    habitaciones: 4,
    banos: 3,
    area: 180,
    descripcion: "Inmueble de ejemplo para ver cómo se verá la ficha. Reemplázalo por una casa real con sus fotos de Google Drive.",
    fotos: ["img/foto-pendiente-casa.webp"],
    destacado: false,
    estado: "disponible"
  },
  // EJEMPLO 5 — reemplazar por un inmueble real
  {
    id: "ejemplo-lote-venta",
    titulo: "Ejemplo: Lote en venta",
    operacion: "venta",
    tipo: "lote",
    zona: "Zona por confirmar",
    precio: 120000000,
    habitaciones: null,
    banos: null,
    area: 300,
    descripcion: "Inmueble de ejemplo para ver cómo se verá la ficha. Reemplázalo por un lote real con sus fotos de Google Drive.",
    fotos: ["img/foto-pendiente-lote.webp"],
    destacado: false,
    estado: "disponible"
  },
  // EJEMPLO 6 — reemplazar por un inmueble real
  {
    id: "ejemplo-local-arriendo",
    titulo: "Ejemplo: Local comercial en arriendo",
    operacion: "arriendo",
    tipo: "local",
    zona: "Zona por confirmar",
    precio: 2000000,
    habitaciones: null,
    banos: 1,
    area: 55,
    descripcion: "Inmueble de ejemplo para ver cómo se verá la ficha. Reemplázalo por un local real con sus fotos de Google Drive.",
    fotos: ["img/foto-pendiente-apartamento.webp"],
    destacado: false,
    estado: "disponible"
  }
];
