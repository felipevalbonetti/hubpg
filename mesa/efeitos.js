import { $, sheets, options, uid, escape as e, notice } from "./base.js?v=17";
import { gm, mine, transmit } from "./sala.js?v=17";
import { S, W, H, blocked, clearLine, distance } from "./visao.js?v=17";
const point = (i) => [((i % W) + 0.5) * S, (Math.floor(i / W) + 0.5) * S];
const sounds = {
  fogueira: "Fogueira",
  chuva: "Chuva",
  floresta: "Floresta",
  coracao: "Coração",
  sussurros: "Sussurros",
};
const attacks = {
  ping: "Ping",
  shot: "Projétil",
  slice: "Corte",
  boom: "Explosão",
  spell: "Magia",
  impact: "Impacto",
};
const drawings = {
  pen: "Caneta",
  rect: "Retângulo",
  circle: "Círculo",
  arrow: "Seta",
  note: "Texto",
  blood: "Sangue",
  tracks: "Pegadas",
  fire: "Incêndio",
  scar: "Marca de batalha",
  audio: "Fonte sonora",
};
let shade;
export function lighting(ctx, b, owner) {
  if (!b.night) return;
  shade ??= document.createElement("canvas");
  if (shade.width !== ctx.canvas.width || shade.height !== ctx.canvas.height) {
    shade.width = ctx.canvas.width;
    shade.height = ctx.canvas.height;
  }
  const g = shade.getContext("2d");
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, shade.width, shade.height);
  g.fillStyle = "rgba(2,2,18," + b.night / 100 + ")";
  g.fillRect(0, 0, shade.width, shade.height);
  g.globalCompositeOperation = "destination-out";
  function cast(pos, r, dir) {
    const [x, y] = point(pos),
      step = 0.035,
      from = dir == null ? -Math.PI : dir - 0.55,
      to = dir == null ? Math.PI : dir + 0.55;
    g.beginPath();
    g.moveTo(x, y);
    for (let a = from; a < to + step; a += step) {
      const dx = Math.cos(a),
        dy = Math.sin(a);
      let d = 0;
      for (; d < r; d += 6) {
        const cx = Math.floor((x + dx * d) / S),
          cy = Math.floor((y + dy * d) / S);
        if (cx < 0 || cy < 0 || cx >= W || cy >= H || blocked(b, cy * W + cx)) break;
      }
      g.lineTo(x + d * dx, y + d * dy);
    }
    g.closePath();
    const grad = g.createRadialGradient(x, y, 10, x, y, r);
    grad.addColorStop(0, "black");
    grad.addColorStop(0.45, "#000c");
    grad.addColorStop(1, "transparent");
    g.fillStyle = grad;
    g.fill();
  }
  const pulse = document.body.classList.contains("leve") ? 0 : Math.sin(performance.now() / 240) * 12;
  for (const [i, t] of Object.entries(b.tiles)) if (t === "torch") cast(+i, 170 + pulse);
  for (const m of b.marks || []) if (m.type === "fire") cast(m.pos, 120 + pulse);
  for (const p of b.pieces) {
    if (p.lamp === "night" && (!owner || p.owner === owner)) cast(p.pos, 320);
    if (p.lamp === "torch") cast(p.pos, 175 + pulse);
    if (p.lamp === "beam") cast(p.pos, 380, ((p.angle || 0) * Math.PI) / 180);
  }
  ctx.drawImage(shade, 0, 0);
}
function line(g, a, b) {
  g.beginPath();
  g.moveTo(...a);
  g.lineTo(...b);
  g.stroke();
}
function mark(g, m) {
  const [x, y] = m.a,
    [u, v] = m.b;
  g.save();
  g.strokeStyle = g.fillStyle = m.color;
  g.lineWidth = 4;
  g.lineCap = g.lineJoin = "round";
  if (m.type === "rect") g.strokeRect(x, y, u - x, v - y);
  if (m.type === "circle") {
    g.beginPath();
    g.arc(x, y, Math.hypot(x - u, y - v), 0, 7);
    g.stroke();
  }
  if (m.type === "pen") {
    g.beginPath();
    for (const p of m.path) g.lineTo(...p);
    g.stroke();
  }
  if (m.type === "arrow") {
    line(g, m.a, m.b);
    const a = Math.atan2(v - y, u - x);
    for (const f of [-0.5, 0.5]) line(g, m.b, [u - 20 * Math.cos(a + f), v - 20 * Math.sin(a + f)]);
  }
  if (m.type === "note") {
    g.font = "bold 21px sans-serif";
    g.shadowBlur = 5;
    g.shadowColor = "#000";
    g.fillText(m.text, x, y);
  }
  if (m.type === "blood" || m.type === "fire") {
    for (let i = 0; i < 35; i++) {
      g.fillStyle = m.type === "fire" ? (i % 2 ? "#fc711abb" : "#ffce54aa") : "#780619cc";
      g.beginPath();
      g.arc(x + Math.sin(i * 23) * i * 0.66, y + Math.cos(i * 17) * i * 0.72, i < 4 ? 11 : 1 + (i % 3), 0, 7);
      g.fill();
    }
  }
  if (m.type === "scar")
    for (let n = -1; n < 2; n++) {
      g.strokeStyle = "#261716";
      line(g, [x - 8 + n * 7, y + 15], [x + 6 + n * 7, y - 14]);
    }
  if (m.type === "tracks")
    for (let i = 0; i < 5; i++) {
      g.fillStyle = "#29180edb";
      g.beginPath();
      g.ellipse(x + (i % 2) * 10, y - i * 13, 4, 7, 0.12, 0, 7);
      g.fill();
    }
  if (m.type === "audio") {
    g.font = "bold 24px sans-serif";
    g.fillText("♫", x, y);
  }
  g.restore();
}
let sketch;
export function ink(g, board, master) {
  for (const m of board.marks || []) if (master || m.type !== "audio") mark(g, m);
  if (master && sketch) mark(g, sketch);
}
export function coords(ev, c) {
  const r = c.getBoundingClientRect();
  return [((ev.clientX - r.left) * c.width) / r.width, ((ev.clientY - r.top) * c.height) / r.height];
}
function strike({ type, a, b }) {
  const c = $("#strike");
  if (
    !c ||
    !Object.hasOwn(attacks, type) ||
    !Array.isArray(a) ||
    !Array.isArray(b) ||
    a.length !== 2 ||
    b.length !== 2 ||
    ![...a, ...b].every(Number.isFinite)
  )
    return;
  const g = c.getContext("2d"),
    start = performance.now(),
    [x, y] = b;
  const hue = {
    ping: "#ffd881",
    shot: "#fffac5",
    spell: "#7debff",
    boom: "#ff7118",
    slice: "#fff",
    impact: "#ff5c51",
  }[type];
  const id = (c.fx = uid());
  function frame(t) {
    if (!c.isConnected || id !== c.fx) return;
    const k = Math.max(0, (t - start) / (type === "ping" ? 1550 : 730));
    g.clearRect(0, 0, c.width, c.height);
    if (k >= 1) return;
    g.save();
    g.globalAlpha = 1 - k * k;
    g.shadowBlur = 18;
    g.shadowColor = g.strokeStyle = g.fillStyle = hue;
    g.lineWidth = 5;
    if (type === "spell" || type === "shot") {
      const p = [a[0] + (x - a[0]) * k, a[1] + (y - a[1]) * k];
      line(g, [p[0] - (x - a[0]) * 0.12, p[1] - (y - a[1]) * 0.12], p);
      g.beginPath();
      g.arc(...p, type === "spell" ? 13 : 5, 0, 7);
      g.fill();
    } else if (type === "slice") {
      g.beginPath();
      g.moveTo(...a);
      g.quadraticCurveTo(x, y - 90, x, y);
      g.lineWidth = 15 * (1 - k);
      g.stroke();
    } else if (type === "ping") {
      g.beginPath();
      g.arc(x, y, 8 + 50 * ((k * 3) % 1), 0, 7);
      g.stroke();
    } else
      for (let i = 0; i < 24; i++) {
        const r = k * (type === "boom" ? 112 : 54),
          n = (i * 2 * Math.PI) / 24;
        line(
          g,
          [x + Math.cos(n) * r * 0.45, y + Math.sin(n) * r * 0.45],
          [x + Math.cos(n) * r, y + Math.sin(n) * r],
        );
      }
    g.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
addEventListener("mesa-strike", (ev) => strike(ev.detail));
const loops = new Map();
let spatial = false;
export function mix(b) {
  for (const [id, a] of loops)
    if (!spatial || !b?.marks?.some((x) => x.id === id) || !$("#board")) {
      a.pause();
      loops.delete(id);
    }
  if (!spatial || !b || !$("#board")) return;
  const ears = b.pieces.filter((p) => mine(p.owner));
  for (const x of b.marks || [])
    if (x.type === "audio" && Object.hasOwn(sounds, x.clip)) {
      let a = loops.get(x.id);
      if (!a) {
        a = new Audio("assets/sons/" + x.clip + ".mp3");
        a.loop = true;
        loops.set(x.id, a);
        a.play().catch(() => {});
      }
      const d = ears.length
        ? Math.min(...ears.map((p) => distance(x.pos, p.pos)))
        : gm()
          ? distance(x.pos, Math.floor(H / 2) * W + W / 2)
          : Infinity;
      a.volume = 0.6 / (1 + (d / 4) ** 2);
    }
}
export function extras(c, board, remote, changed, draw) {
  let x = 0,
    y = 0,
    z = 1,
    start = null;
  const box = $(".tabuleiro"),
    surface = $("#surface");
  box.insertAdjacentHTML(
    "beforebegin",
    `<div class="regua" id="cameraBar"><button class="mini" id="pan" aria-pressed="false">Mover câmera</button><button class="mini" id="less">−</button><button class="mini" id="center">100%</button><button class="mini" id="more">+</button><button class="mini" id="spatial" aria-pressed="false">Som espacial</button></div>`,
  );
  $("#pan").onclick = (ev) =>
    ev.target.setAttribute("aria-pressed", ev.target.getAttribute("aria-pressed") !== "true");
  function paint() {
    surface.style.transform = "translate(" + x + "px," + y + "px) scale(" + z + ")";
    $("#center").textContent = Math.round(z * 100) + "%";
  }
  function zoom(scale, cx = 0, cy = 0) {
    const old = z;
    z = Math.max(0.2, Math.min(9, z * scale));
    x = cx - ((cx - x) * z) / old;
    y = cy - ((cy - y) * z) / old;
    paint();
  }
  $("#less").onclick = () => zoom(0.8);
  $("#more").onclick = () => zoom(1.25);
  $("#center").onclick = () => {
    z = 1;
    x = y = 0;
    paint();
  };
  box.onwheel = (ev) => {
    ev.preventDefault();
    const r = box.getBoundingClientRect();
    zoom(Math.exp(-ev.deltaY * 0.0015), ev.clientX - r.left - r.width / 2, ev.clientY - r.top - r.height / 2);
  };
  box.addEventListener(
    "pointerdown",
    (ev) => {
      if (ev.button === 1 || $("#pan").getAttribute("aria-pressed") === "true") {
        ev.stopPropagation();
        box.setPointerCapture(ev.pointerId);
        start = [ev.clientX - x, ev.clientY - y];
      }
    },
    true,
  );
  box.onpointermove = (ev) => {
    if (start) {
      x = ev.clientX - start[0];
      y = ev.clientY - start[1];
      paint();
    }
  };
  box.onlostpointercapture = () => (start = null);
  $("#spatial").onclick = () => {
    spatial = !spatial;
    $("#spatial").setAttribute("aria-pressed", spatial);
    mix(gm() ? board : remote());
  };
  const watch = setInterval(() => {
    if (!c.isConnected) {
      clearInterval(watch);
      spatial = false;
      mix(null);
    }
  }, 500);
  if (!gm()) return;
  $("#cameraBar").insertAdjacentHTML(
    "afterend",
    `<details id="artTools"><summary>Desenho, ataques e efeitos</summary><div class="regua"><select id="brush">${options({ off: "Usar ferramenta do mapa", ...attacks, ...drawings })}</select><input type="color" id="paintColor" value="#ffbf62"><select id="sourceAudio">${options(sounds)}</select><button class="mini" id="undoMark">Desfazer marca</button></div></details>
 <details id="dragCards"><summary>Arrastar personagem para o mapa</summary><div class="botoes"></div></details>`,
  );
  $("#tool").addEventListener("change", () => {
    $("#brush").value = "off";
    $("#pan").setAttribute("aria-pressed", "false");
  });
  $("#artTools").ontoggle = () => {
    if (!$("#artTools")?.open && $("#brush")) $("#brush").value = "off";
  };
  $("#brush").onchange = () => {
    $("#pan").setAttribute("aria-pressed", "false");
    $("#measure").value = "off";
    $("#measure").onchange();
    $("#hint").textContent = "Clique ou arraste no mapa. Volte à ferramenta do mapa para mover tokens.";
  };
  $("#undoMark").onclick = () => {
    board.marks?.pop();
    changed();
  };
  const rows = sheets();
  for (const f of rows) {
    const b = document.createElement("button");
    b.className = "mini";
    b.draggable = true;
    b.textContent = f.ident.nome || "Personagem";
    b.ondragstart = (ev) => ev.dataTransfer.setData("text/plain", f.id);
    b.onclick = () => {
      $("#pieceName").value = b.textContent;
      $("#tool").value = "place";
      $("#tool").dispatchEvent(new Event("change"));
      c.hero = f;
      $("#life").value = f.atuais?.pv ?? f.maximos?.pv ?? 10;
      $("#maximum").value = f.maximos?.pv ?? $("#life").value;
    };
    $("#dragCards div").append(b);
  }
  if (!rows.length) $("#dragCards div").textContent = "Crie ou importe uma ficha neste navegador.";
  c.ondragover = (ev) => ev.preventDefault();
  c.ondrop = (ev) => {
    ev.preventDefault();
    const f = rows.find((x) => x.id === ev.dataTransfer.getData("text/plain"));
    if (!f) return;
    const [x, y] = coords(ev, c),
      pos = Math.floor(y / S) * W + Math.floor(x / S);
    if (blocked(board, pos) || board.pieces.some((x) => x.pos === pos) || board.pieces.length >= 32)
      return notice("Escolha uma casa livre.");
    const hp = Math.max(0, Number(f.atuais?.pv ?? f.maximos?.pv ?? 10));
    board.pieces.push({
      id: uid(),
      name: f.ident.nome || "PC",
      pos,
      hp,
      max: Math.max(hp, +f.maximos?.pv || 1),
      owner: $("#owner").value,
      src: f.foto || "",
    });
    changed();
  };
  c.addEventListener(
    "pointerdown",
    (ev) => {
      const type = $("#brush").value;
      if (type === "off") return;
      ev.stopImmediatePropagation();
      c.setPointerCapture(ev.pointerId);
      const a = coords(ev, c);
      sketch = {
        type,
        id: uid(),
        a,
        b: a,
        color: $("#paintColor").value,
        path: [a],
        pos: Math.floor(a[1] / S) * W + Math.floor(a[0] / S),
        clip: $("#sourceAudio").value,
      };
    },
    true,
  );
  c.addEventListener(
    "pointermove",
    (ev) => {
      if (!sketch) return;
      ev.stopImmediatePropagation();
      sketch.b = coords(ev, c);
      if (sketch.type === "pen" && sketch.path.length < 3000) sketch.path.push(sketch.b);
      draw();
    },
    true,
  );
  c.onpointercancel = () => {
    sketch = null;
    draw();
  };
  c.onpointerup = () => {
    if (!sketch) return;
    const mark = sketch;
    sketch = null;
    if (Object.hasOwn(attacks, mark.type)) {
      strike(mark);
      transmit("strike", { type: mark.type, a: mark.a, b: mark.b });
      return;
    }
    if (mark.type === "note") {
      mark.text = prompt("Anotação")?.slice(0, 120);
      if (!mark.text) return;
    }
    (board.marks ??= []).push(mark);
    changed();
  };
}
