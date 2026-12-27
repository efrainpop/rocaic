import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const datos = require("../barrios-popayan.js");
test("barrios: 9 comunas ordenadas con barrios y estrato predominante", () => {
  assert.equal(datos.comunas.length, 9);
  assert.deepEqual(datos.comunas.map(c => c.comuna), [1,2,3,4,5,6,7,8,9]);
  for (const c of datos.comunas) {
    assert.ok(c.barrios.length >= 14, "comuna " + c.comuna);
    assert.ok(c.estratoPredominante.length > 0);
    assert.equal(new Set(c.barrios).size, c.barrios.length);
  }
  const total = datos.comunas.reduce((s,c)=>s+c.barrios.length,0);
  assert.ok(total >= 295, "cobertura " + total);
  assert.ok(datos.comunas[8].barrios.includes("María Occidente"));
  assert.ok(datos.comunas[3].barrios.includes("Centro"));
});
test("simulador: desplegables comuna barrio estrato", () => {
  const html = readFileSync(new URL("../simulador.html", import.meta.url), "utf8");
  for (const id of ["comuna","barrio","estrato"]) assert.match(html, new RegExp('id="'+id+'"'));
  assert.match(html, /barrios-popayan\.js/);
  assert.match(html, /recibo de servicios/);
});
