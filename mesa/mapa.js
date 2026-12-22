import {
  suffix,
  $,
  area,
  notice,
  get,
  put,
  uid,
  options,
  readFile,
  bitmap,
  download,
  image,
  pick,
  escape as e,
} from "./base.js";
import { gm, players, request, transmit, mine, roomOpen } from "./sala.js?v=acervo9";
const W = 24,
  H = 16,
  S = 40;
const types = {
  move: "Mover peça",
  place: "Colocar token",
  floor: "Piso",
  wall: "Parede",
  door: "Porta",
  wood: "Móvel",
  grass: "Grama",
  water: "Água",
  torch: "Luz",
  trap: "Armadilha",
  chest: "Tesouro",
  enemy: "Encontro",
  hide: "Ocultar",
  show: "Revelar",
  erase: "Borracha",
};
const colors = {
  floor: "#76665c",
  wall: "#27242a",
  door: "#a97341",
  wood: "#644434",
  water: "#295571",
  grass: "#47583e",
};
const icons = { door: "▥", wood: "▰", torch: "☀", trap: "▲", chest: "▣", enemy: "☠" };
const board = (await get("tabuleiro" + suffix)) || {
  tiles: {},
  fog: {},
  pieces: [],
  night: 0,
  grid: true,
  bg: "",
};
let remote,
  chosen = null,
  sendTimer;
const imgs = new Map();
function ready(src) {
  if (!src || !/^data:image\/(webp|png|jpeg);base64,/.test(src)) return null;
  if (!imgs.has(src)) {
    imgs.set(src, null);
    image(src)
      .then((im) => {
        imgs.set(src, im);
        draw();
        if (gm() && roomOpen()) schedule();
      })
      .catch(() => notice("Falha ao abrir imagem."));
  }
  return imgs.get(src);
}
const visible = (p) => !board.fog[p.pos];
function scenery(ctx, master) {
  ctx.fillStyle = "#403740";
  ctx.fillRect(0, 0, W * S, H * S);
  const bg = ready(board.bg);
  if (bg) ctx.drawImage(bg, 0, 0, W * S, H * S);
  for (let i = 0; i < W * H; i++) {
    const x = (i % W) * S,
      y = Math.floor(i / W) * S,
      t = board.tiles[i];
    if (colors[t]) {
      ctx.fillStyle = colors[t];
      ctx.fillRect(x, y, S, S);
    }
    if (t === "wall") {
      ctx.fillStyle = "#544d57";
      ctx.fillRect(x + 1, y + 1, S - 2, 5);
    }
    if (icons[t]) {
      ctx.fillStyle = t === "trap" ? "#ff857b" : "#ffdf9f";
      ctx.textAlign = "center";
      ctx.font = "bold 27px sans-serif";
      ctx.fillText(icons[t], x + 20, y + 29);
    }
    if (board.grid) {
      ctx.strokeStyle = "#edddbf3a";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, S, S);
    }
  }
  if (board.night) {
    const shade = document.createElement("canvas");
    shade.width = W * S;
    shade.height = H * S;
    const g = shade.getContext("2d");
    g.fillStyle = "rgba(2,2,18," + board.night / 100 + ")";
    g.fillRect(0, 0, W * S, H * S);
    g.globalCompositeOperation = "destination-out";
    for (const [i, t] of Object.entries(board.tiles))
      if (t === "torch") {
        const x = (i % W) * S + 20,
          y = Math.floor(i / W) * S + 20,
          r = g.createRadialGradient(x, y, 10, x, y, 160);
        r.addColorStop(0, "black");
        r.addColorStop(1, "transparent");
        g.fillStyle = r;
        g.fillRect(x - 160, y - 160, 320, 320);
      }
    ctx.drawImage(shade, 0, 0);
  }
  for (const i of Object.keys(board.fog)) {
    ctx.fillStyle = master ? "#0d091989" : "#0e0c15";
    ctx.fillRect((i % W) * S, Math.floor(i / W) * S, S, S);
  }
}
function draw() {
  const c = $("#board");
  if (!c) return;
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);
  if (gm()) scenery(ctx, true);
  else {
    const bg = ready(remote?.bg);
    if (bg) ctx.drawImage(bg, 0, 0);
  }
  for (const p of (gm() ? board : remote)?.pieces || []) {
    const x = (p.pos % W) * S + 20,
      y = Math.floor(p.pos / W) * S + 20,
      im = ready(p.src);
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, 2 * Math.PI);
    ctx.fillStyle = "#36182b";
    ctx.fill();
    ctx.strokeStyle = p.id === chosen ? "cyan" : mine(p.owner) ? "#ffcf79" : "#fff";
    ctx.lineWidth = p.id === chosen ? 4 : 2;
    ctx.stroke();
    if (im) ctx.drawImage(im, x - 18, y - 18, 36, 36);
    else {
      ctx.fillStyle = "white";
      ctx.font = "bold 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.name.slice(0, 2), x, y + 6);
    }
    if (gm() && !visible(p)) {
      ctx.fillStyle = "#17111cb0";
      ctx.fillRect(x - 19, y - 19, 38, 38);
    }
  }
}
function publish() {
  if (!gm() || !roomOpen()) return;
  const c = document.createElement("canvas");
  c.width = W * S;
  c.height = H * S;
  scenery(c.getContext("2d"), false);
  transmit("board", { bg: c.toDataURL("image/webp", 0.82), pieces: board.pieces.filter(visible) });
}
function schedule() {
  clearTimeout(sendTimer);
  sendTimer = setTimeout(publish, 120);
}
function changed() {
  put("tabuleiro" + suffix, board);
  draw();
  schedule();
}
window.addEventListener("mesa-joined", schedule);
window.addEventListener("mesa-exit", () => {
  remote = null;
  chosen = null;
  imgs.clear();
});
window.addEventListener("mesa-board", ({ detail: b }) => {
  if (gm() || !Array.isArray(b?.pieces)) return;
  remote = b;
  imgs.clear();
  draw();
});
window.addEventListener("mesa-move", ({ detail: { owner, move } }) => {
  const p = board.pieces.find((p) => p.id === move?.id && p.owner === owner);
  if (
    p &&
    visible(p) &&
    Number.isInteger(move.pos) &&
    move.pos >= 0 &&
    move.pos < W * H &&
    !board.fog[move.pos] &&
    board.tiles[move.pos] !== "wall"
  ) {
    p.pos = move.pos;
    changed();
  }
});
function dungeon() {
  board.tiles = {};
  board.bg = "";
  board.pieces = [];
  board.fog = {};
  for (let i = 0; i < W * H; i++) board.tiles[i] = "wall";
  let last;
  for (let j = 0; j < 6; j++) {
    const x = 4 + (j % 3) * 8 + pick([-1, 0, 1]),
      y = 4 + Math.floor(j / 3) * 8 + pick([-1, 0]),
      w = pick([1, 2]),
      h = pick([1, 2]);
    for (let a = x - w; a <= x + w; a++)
      for (let b = y - h; b <= y + h; b++) board.tiles[b * W + a] = "floor";
    if (last) {
      let [a, b] = last;
      while (b !== y) {
        b += Math.sign(y - b);
        if (board.tiles[b * W + a] === "wall") board.tiles[b * W + a] = "floor";
      }
      while (a !== x) {
        a += Math.sign(x - a);
        if (board.tiles[b * W + a] === "wall") board.tiles[b * W + a] = "floor";
      }
    }
    board.tiles[y * W + x] = ["torch", "trap", "enemy", "chest", "enemy", "torch"][j];
    last = [x, y];
  }
  chosen = null;
  changed();
}
export async function mapPage() {
  const tokens = (await get("tokens")) || [];
  if (location.hash !== "#mapa") return;
  area.innerHTML = `<article>${
    gm()
      ? `<div class="campos"><label>Ferramenta<select id="tool">${options(types)}</select></label><label>Peça<select id="piece">${options({ "": "Iniciais", ...Object.fromEntries(tokens.map((t) => [t.id, t.name])) })}</select></label>
 <label>Nome<input id="pieceName" maxlength="25" placeholder="NPC"></label><label>Controlado por<select id="owner"></select></label></div>`
      : ""
  }
 <canvas id="board" width="960" height="640" aria-label="Mapa de 24 por 16 casas"></canvas>
 <p id="hint">Selecione uma peça e toque na casa de destino. ${gm() ? "As casas escuras ficam ocultas dos jogadores. A borracha remove a peça ou o terreno." : "A borda dourada indica as suas peças."}</p>
 ${
   gm()
     ? `<details open><summary>Mapa e iluminação</summary><div class="campos"><label>Imagem do mapa${readFile}</label><label>Escuridão<input type="range" min="0" max="98" id="dark" value="${board.night}"></label><label class="botoes"><input type="checkbox" id="grid" ${board.grid ? "checked" : ""}> Grade</label></div>
 <div class="botoes"><button class="btn" id="generate">Gerar masmorra</button><button class="mini" id="hide">Ocultar tudo</button><button class="mini" id="show">Revelar tudo</button><button class="mini" id="clear">Limpar mapa</button><button class="mini" id="export">Baixar vista do mestre</button></div></details>`
     : ""
 }</article>`;
  const c = $("#board");
  updateOwners();
  let paint = false,
    prev;
  function click(ev, drag) {
    const b = c.getBoundingClientRect(),
      x = Math.floor(((ev.clientX - b.left) * W) / b.width),
      y = Math.floor(((ev.clientY - b.top) * H) / b.height);
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const pos = y * W + x,
      mode = gm() ? $("#tool").value : "move";
    if (drag && (!paint || prev === pos || ["move", "place", "erase"].includes(mode))) return;
    prev = pos;
    const pieces = (gm() ? board : remote)?.pieces || [],
      p = pieces.find((t) => t.pos === pos);
    if (mode === "move") {
      if (chosen) {
        const a = pieces.find((t) => t.id === chosen);
        chosen = null;
        if (a && gm()) {
          a.pos = pos;
          changed();
        } else if (a) request("move", { id: a.id, pos });
        draw();
      } else if (p && (gm() || mine(p.owner))) {
        chosen = p.id;
        $("#hint").textContent = p.name + " · escolha o destino.";
        draw();
      }
      return;
    }
    chosen = null;
    if (mode === "place") {
      if (p) return notice("Casa ocupada.");
      if (pieces.length >= 32) return notice("Limite de 32 peças por mapa.");
      const t = tokens.find((t) => t.id === $("#piece").value);
      pieces.push({
        id: uid(),
        pos,
        name: $("#pieceName").value || t?.name || "NPC",
        src: t?.src || "",
        owner: $("#owner").value,
      });
    } else if (mode === "hide") board.fog[pos] = true;
    else if (mode === "show") delete board.fog[pos];
    else if (mode === "erase") {
      if (p) pieces.splice(pieces.indexOf(p), 1);
      else delete board.tiles[pos];
    } else board.tiles[pos] = mode;
    changed();
  }
  c.onpointerdown = (ev) => {
    c.setPointerCapture(ev.pointerId);
    paint = true;
    click(ev, false);
  };
  c.onpointermove = (ev) => click(ev, true);
  c.onlostpointercapture = () => (paint = false);
  draw();
  if (!gm()) return;
  $("#area input[type=file]").onchange = async (ev) => {
    try {
      const im = await bitmap(ev.target.files[0], 1600);
      board.bg = im.toDataURL("image/webp", 0.88);
      imgs.clear();
      changed();
    } catch (err) {
      notice(err.message);
    }
  };
  $("#grid").onchange = (ev) => {
    board.grid = ev.target.checked;
    changed();
  };
  $("#dark").oninput = (ev) => {
    board.night = +ev.target.value;
    changed();
  };
  $("#generate").onclick = () => {
    if (confirm("Substituir o mapa e as peças por uma masmorra?")) dungeon();
  };
  $("#hide").onclick = () => {
    for (let i = 0; i < W * H; i++) board.fog[i] = true;
    changed();
  };
  $("#show").onclick = () => {
    board.fog = {};
    changed();
  };
  $("#clear").onclick = () => {
    if (confirm("Apagar mapa e peças?")) {
      Object.assign(board, { tiles: {}, bg: "", pieces: [], fog: {} });
      changed();
    }
  };
  $("#export").onclick = () => download(c.toDataURL(), "mapa.png");
}
export function updateOwners() {
  if ($("#owner"))
    $("#owner").innerHTML = options(
      { gm: "Mestre", ...Object.fromEntries(players().map((p) => [p.id, p.name])) },
      $("#owner").value,
    );
}
