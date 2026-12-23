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
} from "./base.js?v=17";
import { gm, players, request, individual, mine, roomOpen } from "./sala.js?v=17";
import { W, H, S, setSize, clearLine, vision, ruler, animate } from "./visao.js?v=17";
import { lighting, ink, mix, extras } from "./efeitos.js";
let measure, restartWeather, video;
const sectorKey = "setor" + suffix;
let sector = (await get(sectorKey)) || [0, 0, 0];
const mapKey = () => "tabuleiro" + suffix + (sector.some(Boolean) ? "/zona/" + sector.join("_") : "");
let loaded = mapKey();
function makeBoard() {
  return { tiles: {}, fog: {}, pieces: [], night: 0, grid: true, bg: "" };
}
function clearVideo() {
  video?.pause();
  video?.removeAttribute("src");
  video = null;
}
function startVideo() {
  clearVideo();
  if (!gm() || !board.video) return;
  video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.src = board.video;
  video.play().catch(() => notice("Não foi possível reproduzir o vídeo."));
}
function resize(n) {
  const ratio = [1, 2, 3].includes(n) ? n : 1;
  if (ratio === (board.size || 1)) return;
  if (ratio < (board.size || 1)) return notice("Para reduzir a grade, crie outro setor.");
  const old = W;
  setSize(ratio);
  const move = (i) => Math.floor(i / old) * W + (i % old);
  for (const k of ["tiles", "fog"])
    board[k] = Object.fromEntries(Object.entries(board[k]).map(([i, t]) => [move(+i), t]));
  for (const p of board.pieces) p.pos = move(p.pos);
  for (const m of board.marks || []) m.pos = move(m.pos);
  board.size = ratio;
  changed();
  mapPage();
}

const types = {
  move: "Mover peça",
  place: "Colocar token",
  floor: "Piso",
  wall: "Parede",
  door: "Porta · abrir / fechar",
  locked: "Porta · trancar / destrancar",
  edit: "Editar token",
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
  locked: "#842e30",
  opened: "#37765f",
  wood: "#644434",
  water: "#295571",
  grass: "#47583e",
};
const icons = {
  door: "▥",
  locked: "×",
  opened: "↔",
  wood: "▰",
  torch: "☀",
  trap: "▲",
  chest: "▣",
  enemy: "☠",
};
let board = (await get(loaded)) || makeBoard();
setSize(board.size);
window.addEventListener("hub-import", async ({ detail: { key, value } }) => {
  if (key === sectorKey) {
    sector = value || [0, 0, 0];
    loaded = mapKey();
  } else if (key !== loaded) return;
  const next = loaded,
    latest = await get(next);
  if (loaded !== next) return;
  board = latest || makeBoard();
  setSize(board.size);
  imgs.clear();
  clearVideo();
});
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
        if (!imgs.has(src)) return;
        imgs.set(src, im);
        draw();
        if (gm() && roomOpen()) schedule();
      })
      .catch(() => notice("Falha ao abrir imagem."));
  }
  return imgs.get(src);
}
const visible = (p) => !board.fog[p.pos];
function scenery(ctx, master, mask, owner) {
  ctx.fillStyle = "#403740";
  ctx.fillRect(0, 0, W * S, H * S);
  const bg = video?.readyState >= 2 ? video : ready(board.bg);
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
  ink(ctx, board, master);
  lighting(ctx, board, owner);
  for (let i = 0; i < W * H; i++) {
    if (master ? !board.fog[i] : mask.has(i)) continue;
    ctx.fillStyle = master ? "#0d091989" : "#0e0c15";
    ctx.fillRect((i % W) * S, Math.floor(i / W) * S, S, S);
  }
}
function draw() {
  const c = $("#board");
  if (!c) return;
  if (c.width !== W * S) {
    for (const canvas of [c, $("#strike")]) {
      canvas.width = W * S;
      canvas.height = H * S;
    }
  }
  const ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);
  if (gm()) scenery(ctx, true);
  else {
    const bg = ready(remote?.bg);
    if (bg) ctx.drawImage(bg, 0, 0, W * S, H * S);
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
    if (p.max > 0) {
      ctx.fillStyle = "#210d0d";
      ctx.fillRect(x - 18, y + 13, 36, 6);
      ctx.fillStyle = p.hp / p.max > 0.33 ? "#70de97" : "#fc5c54";
      ctx.fillRect(x - 17, y + 14, (34 * p.hp) / p.max, 4);
    }
    if (p.condition) {
      ctx.fillStyle = "#431222";
      ctx.fillRect(x - 20, y - 20, 40, 13);
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd3cf";
      ctx.fillText(p.condition.slice(0, 6), x, y - 10, 39);
    }
    if (gm() && !visible(p)) {
      ctx.fillStyle = "#17111cb0";
      ctx.fillRect(x - 19, y - 19, 38, 38);
    }
  }
  if (measure) $("#hint").textContent = ruler(ctx, measure, Math.max(0.1, Number($("#meters").value) || 1.5));
}
function publish() {
  if (!gm() || !roomOpen()) return;
  const c = document.createElement("canvas");
  c.width = W * S;
  c.height = H * S;
  const snapshot = (owner) => {
    const mask = vision(board, owner);
    scenery(c.getContext("2d"), false, mask, owner);
    let img = c;
    if (c.width > 1440) {
      img = document.createElement("canvas");
      img.width = 1440;
      img.height = 960;
      img.getContext("2d").drawImage(c, 0, 0, 1440, 960);
    }
    return {
      bg: img.toDataURL("image/webp", video?.readyState >= 2 ? 0.64 : 0.84),
      size: board.size || 1,
      marks: (board.marks || [])
        .filter((m) => m.type === "audio" && mask.has(m.pos))
        .map(({ type, id, pos, clip }) => ({ type, id, pos, clip })),
      pieces: board.pieces
        .filter((p) => mask.has(p.pos))
        .map((p) => {
          if (!p.src || p.src.length < 24000) return p;
          const image = ready(p.src);
          if (!image) return { ...p, src: "" };
          if (!image.token) {
            const thumb = document.createElement("canvas");
            thumb.width = thumb.height = 112;
            thumb.getContext("2d").drawImage(image, 0, 0, 112, 112);
            image.token = thumb.toDataURL("image/webp", 0.82);
          }
          return { ...p, src: image.token };
        }),
      weather: board.weather,
    };
  };
  let common;
  individual((id) =>
    board.individual || board.pieces.some((p) => p.lamp === "night")
      ? snapshot(id)
      : (common ??= snapshot(id)),
  );
}
function schedule() {
  clearTimeout(sendTimer);
  sendTimer = setTimeout(publish, 120);
}
function changed() {
  put(loaded, board);
  mix(board);
  draw();
  schedule();
}
window.addEventListener("mesa-joined", schedule);
window.addEventListener("mesa-exit", () => {
  remote = null;
  setSize(board.size);
  mix(null);
  clearVideo();
  restartWeather?.();
  chosen = null;
  imgs.clear();
});
window.addEventListener("mesa-board", ({ detail: b }) => {
  if (gm() || !Array.isArray(b?.pieces)) return;
  const old = remote;
  remote = b;
  setSize(b.size);
  mix(b);
  if (old?.weather !== b.weather) restartWeather?.();
  const keep = new Set([b.bg, ...b.pieces.map((p) => p.src)]);
  for (const k of imgs.keys()) if (!keep.has(k)) imgs.delete(k);
  if (!$("#board") || !b.bg || ready(b.bg)) draw();
});
window.addEventListener("mesa-move", ({ detail: { owner, move } }) => {
  const p = board.pieces.find((p) => p.id === move?.id && p.owner === owner);
  if (
    p &&
    visible(p) &&
    Number.isInteger(move.pos) &&
    move.pos >= 0 &&
    move.pos < W * H &&
    vision(board, owner).has(move.pos) &&
    !board.pieces.some((other) => other !== p && other.pos === move.pos) &&
    clearLine(board, p.pos, move.pos)
  ) {
    p.pos = move.pos;
    changed();
  }
});
function dungeon() {
  board.marks = [];
  board.video = "";
  clearVideo();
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
  setSize(gm() ? board.size : remote?.size);
  measure = null;
  chosen = null;
  area.innerHTML = `<article>${
    gm()
      ? `<div class="campos"><label>Ferramenta<select id="tool">${options(types)}</select></label><label>Peça<select id="piece">${options({ "": "Iniciais", ...Object.fromEntries(tokens.map((t) => [t.id, t.name])) })}</select></label>
 <label>Nome<input id="pieceName" maxlength="25" placeholder="NPC"></label><label>Controlado por<select id="owner"></select></label></div>
 <div class="campos" id="stats" hidden><label>Vida<input type="number" min="0" value="10" id="life"></label><label>Máxima<input type="number" min="1" value="10" id="maximum"></label><label>Luz<select id="lamp">${options({ off: "Nenhuma", beam: "Lanterna", torch: "Tocha", night: "Visão noturna" })}</select></label><label>Direção em graus<input type="number" id="angle" step="15" value="0"></label><label>Condição<input id="condition" maxlength="36" placeholder="Ex. envenenado"></label><button class="mini" id="savePiece" hidden>Salvar token</button></div>`
      : ""
  }
 <div class="regua"><select id="measure" aria-label="Medição">${options({ off: "Sem medição", line: "Distância", area: "Área circular", cone: "Cone de 60°", square: "Retângulo" })}</select><input aria-label="Metros por casa" id="meters" type="number" value="1.5" step=".1" min=".1"> m por casa</div>
 <p id="hint" aria-live="polite">Selecione uma peça e toque no destino.</p>
 <div class="tabuleiro"><div id="surface"><canvas id="board" width="${W * S}" height="${H * S}" aria-label="Mapa de ${W} por ${H} casas"></canvas>
 <canvas id="strike" width="${W * S}" height="${H * S}" aria-hidden="true"></canvas></div>
 <canvas id="clima" width="960" height="640" aria-hidden="true"></canvas></div>
 <p>${gm() ? "A névoa usa a posição dos tokens atribuídos aos jogadores. Sem token na visão individual, a tela fica escura. Paredes e portas fechadas bloqueiam a visão automática. Use Porta na mesma casa para mudar o estado. A névoa manual prevalece." : "A borda dourada indica as suas peças. Peça ao mestre para abrir portas e atribuir um token se o mapa estiver escuro."} Para medir, escolha o formato e arraste no mapa.</p>
 ${
   gm()
     ? `<details><summary>Andares e expansão · setor ${sector[0]}, ${sector[1]} · andar ${sector[2]}</summary>
 <form class="campos" id="sector">${["Setor X", "Setor Y", "Andar (0 = térreo)"].map((label, i) => "<label>" + label + '<input type="number" required name="p' + i + '" value="' + sector[i] + '"></label>').join("")}<button class="btn">Abrir ou criar</button></form>
 <div class="botoes" id="travel">${["← Oeste", "Leste →", "↑ Norte", "Sul ↓", "Subir andar", "Descer andar"].map((t, i) => '<button class="mini" data-travel="' + i + '">' + t + "</button>").join("")}</div>
 <div class="botoes"><select id="sizeMap">${options({ 1: "24 × 16", 2: "48 × 32", 3: "72 × 48" }, String(board.size || 1))}</select><button id="expand" class="mini">Ampliar grade</button></div></details>
 <details open><summary>Mapa e iluminação</summary><div class="campos">
 <label>Névoa de guerra<select id="vision">${options({ manual: "Manual", party: "Visão do grupo", individual: "Visão individual" }, board.individual ? "individual" : board.party ? "party" : "manual")}</select></label>
 <label>Raio em casas<input id="radius" type="number" min="1" max="30" value="${board.radius || 8}"></label>
 <label>Clima<select id="weather">${options({ off: "Sem efeito", rain: "Chuva", fire: "Fogo", smoke: "Fumaça", snow: "Neve" }, board.weather)}</select></label></div><div class="campos"><label>Imagem ou vídeo MP4 / WebM<input id="mapMedia" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"></label><label>Escuridão<input type="range" min="0" max="98" id="dark" value="${board.night}"></label><label class="botoes"><input type="checkbox" id="grid" ${board.grid ? "checked" : ""}> Grade</label></div>
 <div class="botoes"><button class="btn" id="generate">Gerar masmorra</button><button class="mini" id="hide">Ocultar tudo</button><button class="mini" id="show">Revelar tudo</button><button class="mini" id="clear">Limpar mapa</button><button class="mini" id="export">Baixar vista do mestre</button></div></details>`
     : ""
 }</article>`;
  const c = $("#board");
  restartWeather = animate($("#clima"), () => {
    const v = (gm() ? board : remote)?.weather;
    return v !== "off" ? v : null;
  });
  restartWeather();
  updateOwners();
  $("#measure").onchange = () => {
    if ($("#measure").value !== "off" && $("#brush")) $("#brush").value = "off";
    measure = null;
    chosen = null;
    draw();
    $("#hint").textContent =
      $("#measure").value === "off"
        ? "Selecione uma peça e toque no destino."
        : "Arraste para medir. Escolha Sem medição para voltar.";
  };
  $("#meters").oninput = draw;
  function stats() {
    const max = Math.max(1, Math.min(99999, +$("#maximum").value || 1));
    return {
      lamp: $("#lamp").value,
      angle: +$("#angle").value || 0,
      max,
      hp: Math.max(0, Math.min(max, +$("#life").value)),
      condition: $("#condition").value.trim(),
      owner: $("#owner").value,
    };
  }
  function describe(p) {
    return [p.name, p.max ? p.hp + "/" + p.max + " PV" : "", p.condition].filter(Boolean).join(" · ");
  }

  let paint = false,
    prev;
  function click(ev, drag) {
    const b = c.getBoundingClientRect(),
      x = Math.floor(((ev.clientX - b.left) * W) / b.width),
      y = Math.floor(((ev.clientY - b.top) * H) / b.height);
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const pos = y * W + x,
      mode = gm() ? $("#tool").value : "move";
    if (drag && (!paint || prev === pos)) return;
    if ($("#measure").value !== "off") {
      if (!drag) measure = { a: pos, b: pos, mode: $("#measure").value };
      else if (measure) measure.b = pos;
      prev = pos;
      draw();
      return;
    }
    if (drag && ["move", "place", "edit", "erase", "door", "locked"].includes(mode)) return;
    prev = pos;
    const pieces = (gm() ? board : remote)?.pieces || [],
      p = pieces.find((t) => t.pos === pos);
    if (mode === "edit") {
      if (!p) return notice("Escolha uma peça.");
      chosen = p.id;
      $("#lamp").value = p.lamp || "off";
      $("#angle").value = p.angle || 0;
      $("#pieceName").value = p.name;
      $("#maximum").value = p.max || 10;
      $("#life").value = p.hp ?? 10;
      $("#condition").value = p.condition || "";
      $("#owner").value = players().some((a) => a.id === p.owner) ? p.owner : "gm";
      $("#savePiece").hidden = false;
      $("#hint").textContent = describe(p);
      draw();
      return;
    }
    if (mode === "move") {
      if (chosen) {
        const a = pieces.find((t) => t.id === chosen);
        chosen = null;
        if (p && p !== a) {
          draw();
          return notice("Casa ocupada.");
        }
        if (a && gm()) {
          a.pos = pos;
          changed();
        } else if (a) request("move", { id: a.id, pos });
        draw();
      } else if (p && !gm() && !mine(p.owner)) {
        $("#hint").textContent = describe(p);
      } else if (p && (gm() || mine(p.owner))) {
        chosen = p.id;
        $("#hint").textContent = describe(p) + " · escolha o destino.";
        draw();
      }
      return;
    }
    chosen = null;
    if (mode === "place") {
      if (["wall", "door", "locked"].includes(board.tiles[pos]))
        return notice("Remova a parede ou abra a porta antes de colocar a peça.");
      if (p) return notice("Casa ocupada.");
      if (pieces.length >= 32) return notice("Limite de 32 peças por mapa.");
      const t = tokens.find((t) => t.id === $("#piece").value);
      pieces.push({
        id: uid(),
        pos,
        name: $("#pieceName").value || t?.name || "NPC",
        src: c.hero?.foto || t?.src || "",
        ...stats(),
      });
    } else if (mode === "door") {
      if (board.tiles[pos] === "locked") return notice("Destranque a porta primeiro.");
      board.tiles[pos] = board.tiles[pos] === "door" ? "opened" : "door";
    } else if (mode === "locked") board.tiles[pos] = board.tiles[pos] === "locked" ? "door" : "locked";
    else if (mode === "hide") board.fog[pos] = true;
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
  extras(c, board, () => remote, changed, draw);
  draw();
  if (!gm()) return;
  startVideo();
  let lastSend = 0;
  const frame = setInterval(() => {
    if (!c.isConnected || !gm()) {
      clearInterval(frame);
      if (!$("#board") || !gm()) clearVideo();
      return;
    }
    if (
      document.hidden ||
      (!video &&
        (!board.night ||
          (!Object.values(board.tiles).includes("torch") &&
            !board.pieces.some((p) => p.lamp === "torch") &&
            !board.marks?.some((m) => m.type === "fire"))))
    )
      return;
    const now = performance.now(),
      eco = document.body.classList.contains("leve");
    if (!eco || now - lastSend >= 500) draw();
    if (now - lastSend >= (eco ? 900 : video ? 350 : 1000)) {
      lastSend = now;
      if (roomOpen() && (video || board.night)) publish();
    }
  }, 80);
  $("#expand").onclick = () => resize(+$("#sizeMap").value);
  for (const b of document.querySelectorAll("#travel button"))
    b.onclick = () => {
      const i = Number(b.dataset.travel),
        axis = Math.floor(i / 2),
        f = $("#sector");
      f.elements["p" + axis].value = sector[axis] + [-1, 1, -1, 1, 1, -1][i];
      f.requestSubmit();
    };
  $("#sector").onsubmit = async (ev) => {
    ev.preventDefault();
    const v = new FormData(ev.target);
    const coords = [0, 1, 2].map((i) => Number(v.get("p" + i)));
    if (!coords.every(Number.isSafeInteger)) return notice("Coordenadas inválidas.");
    await put(loaded, board);
    await put(sectorKey, coords);
    sector = coords;
    loaded = mapKey();
    board = (await get(loaded)) || makeBoard();
    setSize(board.size);
    imgs.clear();
    clearVideo();
    await mapPage();
    schedule();
  };

  $("#vision").onchange = (ev) => {
    board.individual = ev.target.value === "individual";
    board.party = ev.target.value === "party";
    changed();
  };
  $("#radius").onchange = (ev) => {
    board.radius = Math.max(1, Math.min(30, Math.round(+ev.target.value || 8)));
    ev.target.value = board.radius;
    changed();
  };
  $("#weather").onchange = (ev) => {
    board.weather = ev.target.value;
    restartWeather();
    changed();
  };
  $("#tool").onchange = (ev) => {
    c.hero = null;
    $("#stats").hidden = !["place", "edit"].includes(ev.target.value);
    $("#savePiece").hidden = true;
    chosen = null;
    $("#measure").value = "off";
    $("#measure").onchange();
    if (ev.target.value === "edit") $("#hint").textContent = "Toque em um token para editar.";
  };
  $("#savePiece").onclick = () => {
    const p = board.pieces.find((p) => p.id === chosen);
    if (!p) return;
    Object.assign(p, stats(), { name: $("#pieceName").value || p.name });
    $("#hint").textContent = describe(p);
    chosen = null;
    $("#savePiece").hidden = true;
    changed();
  };
  $("#mapMedia").onchange = async (ev) => {
    try {
      const file = ev.target.files[0];
      if (!file) return;
      if (["video/mp4", "video/webm"].includes(file.type)) {
        if (file.size > 10 * 1024 * 1024) return notice("Use vídeo de até 10 MB.");
        board.video = await new Promise((ok, bad) => {
          const r = new FileReader();
          r.onload = () => ok(r.result);
          r.onerror = bad;
          r.readAsDataURL(file);
        });
        board.bg = "";
        startVideo();
        changed();
        return;
      }
      const im = await bitmap(file, 2400);
      board.video = "";
      clearVideo();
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
  $("#generate").onclick = async () => {
    if (confirm("Substituir o mapa e as peças por uma masmorra?")) {
      await cofre.keep(loaded, board, "Lixeira");
      dungeon();
    }
  };
  $("#hide").onclick = () => {
    for (let i = 0; i < W * H; i++) board.fog[i] = true;
    changed();
  };
  $("#show").onclick = () => {
    board.fog = {};
    changed();
  };
  $("#clear").onclick = async () => {
    if (confirm("Apagar mapa e peças?")) {
      await cofre.keep(loaded, board, "Lixeira");
      clearVideo();
      Object.assign(board, { tiles: {}, bg: "", pieces: [], fog: {}, video: "", marks: [] });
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
