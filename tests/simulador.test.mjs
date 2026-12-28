// Pruebas de comportamiento del simulador ROCA (método ub-mode:
// TDD, probar comportamiento no implementación, límites exactos).
// Ejecutar: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sim = require("../simulador.js");
const datos = require("../datos-simulados.js");
const propios = require("../datos-propios-roca.js");

const base = { ciudad: "Popayán", tipo: "apartamento", area: 60, habitaciones: 3, banos: 2 };

test("validar: entrada válida no da errores", () => {
  assert.deepEqual(sim.validar(base), []);
});

test("validar: límites exactos de área y habitaciones", () => {
  assert.deepEqual(sim.validar({ ...base, area: 5000, habitaciones: 20, banos: 20 }), []);
  assert.ok(sim.validar({ ...base, area: 5001 }).length > 0);
  assert.ok(sim.validar({ ...base, area: 0 }).length > 0);
  assert.ok(sim.validar({ ...base, habitaciones: 21 }).length > 0);
  assert.ok(sim.validar({ ...base, banos: -1 }).length > 0);
  assert.ok(sim.validar(null).length > 0);
  assert.ok(sim.validar({}).length >= 3);
});

test("estimar: apartamento Popayán da rango ordenado y redondeado a mil", () => {
  const r = sim.estimar(base, datos, propios);
  assert.equal(r.ok, true);
  assert.ok(r.bajo < r.estimado && r.estimado < r.alto);
  assert.equal(r.estimado % 1000, 0);
  assert.equal(r.aviso, "Estimación comercial, no avalúo");
});

test("estimar: local Popayán usa canon propio actual, no oferta vigente", () => {
  const r = sim.estimar({ ciudad: "Popayán", tipo: "local", area: 20, habitaciones: 0, banos: 1 }, datos, propios);
  assert.equal(r.ok, true);
  assert.equal(r.fuenteDatos, "propios-actuales");
  assert.match(r.indicadores.fuente, /sin disponibilidad/);
});

test("solo Popayán: datos sin otras ciudades y otra ciudad se rechaza", () => {
  assert.deepEqual(Object.keys(datos.ciudades), ["Popayán"]);
  assert.deepEqual(Object.keys(datos.regiones), ["Cauca"]);
  for (const ciudad of ["Bogotá", "Medellín", "Cali", "Cartagena", "Ciudad Inventada"]) {
    const r = sim.estimar({ ciudad, tipo: "casa", area: 100, habitaciones: 3, banos: 2 }, datos, propios);
    assert.equal(r.ok, false, ciudad);
    assert.match(r.errores.join(" "), /solo está disponible para Popayán/);
  }
});

test("estimar: tipo no soportado devuelve error, no excepción", () => {
  const r = sim.estimar({ ciudad: "Popayán", tipo: "castillo", area: 100 }, datos, null);
  assert.equal(r.ok, false);
});

test("estimar: sin datos devuelve error, no excepción", () => {
  const r = sim.estimar(base, null, null);
  assert.equal(r.ok, false);
  assert.ok(r.errores.length > 0);
});

test("estimar: extras tienen tope (habitaciones y baños)", () => {
  const a = sim.estimar({ ...base, habitaciones: 5, banos: 4 }, datos, null);
  const b = sim.estimar({ ...base, habitaciones: 20, banos: 20 }, datos, null);
  assert.equal(a.estimado, b.estimado);
});

test("estimar: parqueadero y amoblado suben el estimado", () => {
  const sin = sim.estimar(base, datos, null);
  const con = sim.estimar({ ...base, parqueadero: true, amoblado: true }, datos, null);
  assert.ok(con.estimado > sin.estimado);
});

test("estimar: estrato 1 baja y estrato 6 sube frente a sin estrato", () => {
  const sin = sim.estimar(base, datos, null);
  assert.ok(sim.estimar({ ...base, estrato: "1" }, datos, null).estimado < sin.estimado);
  assert.ok(sim.estimar({ ...base, estrato: "6" }, datos, null).estimado > sin.estimado);
});

test("estimar: apartamento Popayán usa muestra agregada anonimizada", () => {
  const r = sim.estimar(base, datos, propios);
  assert.equal(r.fuenteDatos, "muestra-popayan");
  assert.equal(r.registrosPropios, 17);
  assert.equal(r.baseM2, 15000);
  assert.equal(r.estimado, 1017000);
  assert.equal(r.bajo, 864000);
  assert.equal(r.alto, 1170000);
  assert.match(r.indicadores.fuente, /muestras de mercado en Popayán/);
  assert.doesNotMatch(r.indicadores.fuente, /https?:/);
});

test("estimar: local con 2 registros actuales da confianza media", () => {
  const r = sim.estimar({ ciudad: "Popayán", tipo: "local", area: 20, habitaciones: 0, banos: 1 }, datos, propios);
  assert.equal(r.confianza, "media");
  assert.equal(r.registrosPropios, 2);
});

test("estimar: precioActual en cero no se usa como canon", () => {
  const falsos = { fuente: "prueba", registros: [{ ciudad: "Popayán", tipo: "local", area: 20, habitaciones: 0, precioActual: 0, precioHistorico: 700000, fecha: "2024" }] };
  const r = sim.estimar({ ciudad: "Popayán", tipo: "local", area: 20, habitaciones: 0, banos: 1 }, datos, falsos);
  assert.equal(r.fuenteDatos, "propios-historicos");
});

test("estimar: antigüedad, mascotas y administración ajustan", () => {
  const sin = sim.estimar(base, datos, null);
  const con = sim.estimar({ ...base, administracionIncluida: true, mascotas: true }, datos, null);
  assert.ok(con.estimado > sin.estimado);
});

test("muestra 57: cobertura y separación vivienda/comercial sin fuentes", () => {
  assert.equal(propios.muestraGeneral.registros, 57);
  assert.deepEqual(propios.muestraGeneral.cobertura, { area: 50, habitaciones: 44, banos: 34, barrio: 28, estrato: 20 });
  const apto = sim.estimar(base, datos, propios);
  assert.equal(apto.grupo, "vivienda");
  assert.match(apto.indicadores.fuente, /57 registros/);
  assert.match(apto.indicadores.fuente, /vivienda y comercial separados/);
  assert.doesNotMatch(JSON.stringify(apto), /https?:\/\//);
  const local = sim.estimar({ ciudad: "Popayán", tipo: "local", area: 20, habitaciones: 0, banos: 1 }, datos, propios);
  assert.equal(local.grupo, "comercial");
  assert.ok(local.factores.some(f => /no se recalibra/.test(f.detalle)));
});

test("no regresión Popayán: base 60 m² estrato 3 exacto antes/después", () => {
  const r = sim.estimar({ ...base, estrato: "3" }, datos, propios);
  assert.equal(r.estimado, 972000);
  assert.equal(r.bajo, 826000);
  assert.equal(r.alto, 1118000);
  assert.equal(r.confianza, "media");
  assert.equal(r.fuenteDatos, "muestra-popayan");
  assert.equal(r.usoFallback, false);
  assert.ok(!r.factores.some(f => /Recorte del multiplicador/.test(f.nombre)));
});

test("extremo: todos los extras activan techo 2.0 con trazabilidad", () => {
  const r = sim.estimar({ ...base, habitaciones: 20, banos: 20, estrato: "6",
    parqueadero: true, amoblado: true, administracionIncluida: true,
    antiguedad: "nuevo", mascotas: true }, datos, propios);
  assert.equal(r.indicadores.multiplicadorAjuste, 2.0);
  assert.equal(r.estimado, 1800000); // 15000*60*2.0, antes 1881000 sin techo
  assert.ok(r.factores.some(f => /Recorte del multiplicador/.test(f.nombre) && /techo 2\.0/.test(f.detalle)));
});

test("piso 0.3: ajuste muy negativo no hunde el estimado", () => {
  const d = JSON.parse(JSON.stringify(datos));
  d.ajustes.porEstrato["1"] = -0.95;
  const r = sim.estimar({ ...base, habitaciones: 1, banos: 1, estrato: "1" }, d, null);
  assert.equal(r.indicadores.multiplicadorAjuste, 0.3);
  assert.ok(r.factores.some(f => /piso 0\.3/.test(f.detalle)));
});

test("fallback regional: sin base directa en ciudad usa región", () => {
  const d = JSON.parse(JSON.stringify(datos));
  delete d.ciudades["Popayán"].baseM2.apartamento;
  const r = sim.estimar({ ...base, estrato: "3" }, d, null);
  assert.equal(r.ok, true);
  assert.equal(r.usoFallback, true);
  assert.equal(r.confianza, "baja");
  assert.equal(r.fuenteDatos, "simulados");
  assert.equal(r.baseM2, 9000);
  assert.equal(r.estimado, 583000);
});

test("fallback sin base regional: error con trazabilidad, sin excepción", () => {
  const r = sim.estimar({ ciudad: "Popayán", tipo: "bodega", area: 100 }, datos, null);
  assert.equal(r.ok, false);
  assert.equal(r.usoFallback, true);
  assert.equal(r.confianza, "baja");
  assert.equal(r.fuenteDatos, "simulados");
});

test("guardas: ajustes NaN/null/faltantes no contaminan el estimado", () => {
  const d = JSON.parse(JSON.stringify(datos));
  d.ajustes.parqueadero = null;
  d.ajustes.amoblado = "no-numero";
  delete d.ajustes.mascotas;
  d.ajustes.porEstrato = null;
  const r = sim.estimar({ ...base, parqueadero: true, amoblado: true, mascotas: true, estrato: "6" }, d, null);
  assert.equal(r.ok, true);
  assert.ok(Number.isFinite(r.estimado) && r.estimado > 0);
});
