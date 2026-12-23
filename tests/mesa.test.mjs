import { test } from "node:test";
import assert from "node:assert/strict";
import { visibleRecords } from "../mesa/registros.js";
import { W, vision, clearLine } from "../mesa/visao.js";
const board = () => ({
  tiles: {},
  fog: {},
  pieces: [
    { pos: 0, owner: "a" },
    { pos: 16, owner: "b" },
    { pos: 10, owner: "gm" },
  ],
  individual: true,
  radius: 6,
});

test("Névoa individual separa participantes e não dá visão ao espectador", () => {
  const map = board();
  assert.equal(vision(map, "a").has(0), true);
  assert.equal(vision(map, "a").has(16), false);
  assert.equal(vision(map, "b").has(16), true);
  assert.equal(vision(map, "c").size, 0);
  map.individual = false;
  map.party = true;
  assert.equal(vision(map, "c").has(16), true);
  assert.equal(vision(map, "c").has(8), false);
});

test("Bloqueios impedem atravessar paredes, portas e quinas", () => {
  const map = board();
  for (const type of ["wall", "door", "locked"]) {
    map.tiles[1] = type;
    const mask = vision(map, "a");
    assert.ok(mask.has(1));
    assert.ok(!mask.has(2));
    assert.ok(!mask.has(W + 1));
    assert.ok(!clearLine(map, 0, 1));
    assert.ok(!clearLine(map, 0, 2));
  }
  map.tiles[1] = "opened";
  assert.ok(clearLine(map, 0, 2) && vision(map, "a").has(2));
  map.fog[1] = true;
  assert.ok(!vision(map, "a").has(1) && !vision(map, "a").has(2));
  assert.ok(!clearLine(map, 0, 2));
});

test("Compartilhamento remove missões secretas, notas privadas e campos internos", () => {
  const copy = visibleRecords([
    { kind: "Secreta", name: "senha" },
    { kind: "Principal", name: "senha", private: true },
    { kind: "Nota", name: "senha" },
    { kind: "Item", name: "Lanterna", qty: 1, notes: "senha" },
  ]);
  assert.equal(copy.length, 1);
  assert.equal(copy[0].name, "Lanterna");
  assert.ok(!JSON.stringify(copy).includes("senha"));
});
