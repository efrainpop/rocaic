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

test("estimar: ciudad desconocida cae a fallback regional baja confianza", () => {
  const r = sim.estimar({ ciudad: "Ciudad Inventada", tipo: "casa", area: 100, habitaciones: 3, banos: 2 }, datos, propios);
  assert.equal(r.ok, true);
  assert.equal(r.usoFallback, true);
  assert.equal(r.confianza, "baja");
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

test("estimar: mezcla 50/50 y amplitud exactas apartamento Popayán", () => {
  const r = sim.estimar(base, datos, propios);
  assert.equal(r.estimado, 853000);
  assert.equal(r.bajo, 640000);
  assert.equal(r.alto, 1066000);
  assert.equal(r.indicadores.amplitudRangoPct, 25);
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
