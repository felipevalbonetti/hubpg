import { test } from "node:test";
import assert from "node:assert/strict";
import { visibleRecords } from "../mesa/registros.js";
import { W, H, setSize, distance, vision, clearLine } from "../mesa/visao.js";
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

test("A ampliação da grade mantém a posição e a visão na última linha", () => {
  try {
    for (const n of [1, 2, 3]) {
      setSize(n);
      assert.equal(W, 24 * n);
      assert.equal(H, 16 * n);
      const pos = W * H - 1;
      const map = { ...board(), pieces: [{ pos, owner: "a" }] };
      assert.equal(distance(pos, pos - W), 1);
      assert.equal(vision(map, "a").has(pos), true);
      assert.equal(vision(map, "b").size, 0);
      map.tiles[pos - W] = "wall";
      assert.equal(vision(map, "a").has(pos - 2 * W), false);
    }
    setSize(12345);
    assert.equal(W, 24);
  } finally {
    setSize(1);
  }
});

test("Cartas da campanha preservam a censura e omitem o vínculo privado", () => {
  const [card] = visibleRecords([
    { kind: "Personagem", body: "Veio de ██████", secret: "Arquivo", cardSource: "privado" },
  ]);
  assert.equal(card.body, "Veio de ██████");
  assert.equal("secret" in card, false);
  assert.equal("cardSource" in card, false);
});
