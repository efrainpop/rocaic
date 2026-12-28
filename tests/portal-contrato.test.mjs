// Contratos visibles del portal ROCA (ub-mode + Map/Observe/Build/Compare).
// No prueban implementación interna: protegen marca, contactos, rutas y
// estados que un visitante o la app necesitan para funcionar.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");
const index = leer("index.html");
const simulador = leer("simulador.html");
const styles = leer("styles.css");
const sw = leer("service-worker.js");
const manifest = JSON.parse(leer("manifest.webmanifest"));

test("portada: marca, Popayán y contactos vigentes", () => {
  assert.match(index, /ROCA Inmobiliaria &amp; Constructora|Roca Inmobiliaria &amp; Constructora/);
  assert.match(index, /Popayán, Cauca/);
  assert.match(index, /3118314902/);
  assert.match(index, /3246326167/);
  assert.doesNotMatch(index + simulador, /3164613657|laroca\.minegos\.co|LA ROCA E&R/);
});

test("portada: buscador y simulador son rutas visibles", () => {
  assert.match(index, /id="buscador-form"/);
  assert.match(index, /href="simulador\.html"[^>]*>\s*Simulador de arrendamientos/s);
  assert.match(simulador, /Estimación comercial, no avalúo/);
});

test("portada: imagen principal prioritaria no se difiere", () => {
  const hero = index.match(/<img class="hero-image"[^>]*>/s)?.[0] ?? "";
  assert.match(hero, /fetchpriority="high"/);
  assert.doesNotMatch(hero, /loading="lazy"/);
});

test("PWA: manifiesto instalable y rutas relativas", () => {
  assert.equal(manifest.name, "ROCA Inmobiliaria & Constructora");
  assert.equal(manifest.short_name, "ROCA");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  assert.ok(manifest.icons.some((icon) => icon.sizes === "512x512"));
});

test("service worker: cada HTML se guarda bajo su propia ruta", () => {
  assert.doesNotMatch(sw, /cache\.put\('index\.html', copy\)/);
  assert.match(sw, /cache\.put\(request, copy\)/);
  assert.match(sw, /caches\.match\(request, \{ ignoreSearch: true \}\)/);
});

test("accesibilidad básica: un h1, imágenes con alt y skip link", () => {
  assert.equal((index.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((simulador.match(/<h1\b/g) ?? []).length, 1);
  assert.doesNotMatch(index, /<img(?![^>]*\balt=)[^>]*>/);
  assert.match(index, /class="skip-link" href="#contenido"/);
});

test("SEO local: metadatos, schema, FAQ, robots y sitemap", () => {
  const robots = leer("robots.txt");
  const sitemap = leer("sitemap.xml");
  assert.match(index, /<title>ROCA Inmobiliaria &amp; Constructora \| Arriendos y contratos en Popayán<\/title>/);
  assert.match(index, /rel="canonical" href="https:\/\/efrainpop\.github\.io\/rocaic\//);
  assert.match(index, /name="twitter:card" content="summary_large_image"/);
  assert.match(index, /"@type": "RealEstateAgent"/);
  assert.match(index, /"@type":"FAQPage"/);
  assert.match(index, /id="preguntas"/);
  assert.match(simulador, /<title>Simulador de arriendo en Popayán/);
  assert.match(simulador, /rel="canonical" href="https:\/\/efrainpop\.github\.io\/rocaic\/simulador\.html"/);
  assert.match(simulador, /"@type":"WebApplication"/);
  assert.match(robots, /Sitemap: https:\/\/efrainpop\.github\.io\/rocaic\/sitemap\.xml/);
  assert.match(sitemap, /simulador\.html/);
  assert.doesNotMatch(index, /\.netlify\/images/);
});

test("microinteracciones originales: feedback táctil, foco y movimiento reducido", () => {
  assert.match(styles, /\.search-tab:active/);
  assert.match(styles, /\.property-card:focus-within/);
  assert.match(styles, /\.fav-button\.is-fav span/);
  assert.match(styles, /\.ficha-dialog\[open\]/);
  assert.match(styles, /@media \(hover: hover\) and \(pointer: fine\)/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none !important/);
  assert.match(styles, /\.galeria-punto \{[^}]*width: 2\.75rem;[^}]*height: 2\.75rem;/s);
  assert.doesNotMatch(styles, /openui\.lol|21ar\/open-ui/);
});
