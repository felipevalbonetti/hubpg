import {
  $,
  area,
  bitmap,
  notice,
  put,
  get,
  remove,
  uid,
  escape as e,
  download,
  readFile,
  image,
} from "./base.js?v=17";
let raf,
  recorder,
  source,
  px = 0,
  py = 0;
export function stopAnimation() {
  cancelAnimationFrame(raf);
  if (recorder?.state === "recording") recorder.stop();
}
function cut(im, tolerance) {
  const c = document.createElement("canvas");
  c.width = im.width;
  c.height = im.height;
  const ctx = c.getContext("2d");
  ctx.drawImage(im, 0, 0);
  if (!tolerance) return c;
  const { width: w, height: h } = c,
    img = ctx.getImageData(0, 0, w, h),
    v = img.data,
    seen = new Uint8Array(w * h);
  const stack = [];
  for (let i = 0; i < w; i++) stack.push(i, w * (h - 1) + i);
  for (let j = 0; j < h; j++) stack.push(w * j, w * j + w - 1);
  const base = [v[0], v[1], v[2]];
  while (stack.length) {
    const n = stack.pop(),
      i = n * 4;
    if (n < 0 || n >= w * h || seen[n]) continue;
    seen[n] = 1;
    if (v[i + 3] && Math.hypot(v[i] - base[0], v[i + 1] - base[1], v[i + 2] - base[2]) > tolerance) continue;
    v[i + 3] = 0;
    if (n % w) stack.push(n - 1);
    if (n % w !== w - 1) stack.push(n + 1);
    stack.push(n - w, n + w);
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
// Projeta cada triângulo da malha sobre o recorte, preservando a textura.
function triangle(ctx, im, a, b, c) {
  const [x, y, u, v] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    ex = c[0] - x,
    ey = c[1] - y,
    d = dx * ey - dy * ex;
  function coeff(i) {
    const p = b[i] - a[i],
      q = c[i] - a[i];
    return [(p * ey - q * dy) / d, (dx * q - ex * p) / d];
  }
  const [A, C] = coeff(2),
    [B, D] = coeff(3);
  ctx.save();
  ctx.beginPath();
  const mx = (u + b[2] + c[2]) / 3,
    my = (v + b[3] + c[3]) / 3;
  for (const p of [a, b, c]) ctx.lineTo(mx + (p[2] - mx) * 1.035, my + (p[3] - my) * 1.035);
  ctx.closePath();
  ctx.clip();
  ctx.transform(A, B, C, D, u - A * x - C * y, v - B * x - D * y);
  ctx.drawImage(im, 0, 0);
  ctx.restore();
}
export async function tokens() {
  const list = (await get("tokens")) || [];
  if (location.hash !== "#tokens") return;
  area.innerHTML = `<article><div class="dupla"><div><canvas id="token" width="512" height="512" aria-label="Prévia do token"></canvas><p>Arraste o retrato para enquadrar. O quadriculado indica transparência.</p></div>
 <div class="pilha"><label>Retrato${readFile}</label><div class="campos"><label>Nome<input id="tname" placeholder="Meu token" maxlength="45"></label><label>Moldura<select id="style"><option>Ouro</option><option>Runas</option><option>Energia</option><option>Livre</option></select></label></div>
 <label>Cor da borda<input id="color" type="color" value="#f4b95d"></label>
 <label>Zoom<input type="range" id="zoom" min="50" max="280" value="100"></label>
 <label>Remover fundo uniforme<input type="range" id="cut" min="0" max="200" value="0"></label><p>Comece com um fundo liso. A remoção usa a cor do canto superior esquerdo.</p>
 <div class="botoes"><button class="btn" id="keep">Guardar token</button><button class="mini" id="png">Baixar PNG</button></div>
 </div></div></article>
 <article><h2>Animador de tokens</h2><p>Escolha uma articulação e toque no retrato para posicioná-la. Ajuste a respiração, o balanço e o brilho. Os três ossos controlam a malha do busto.</p>
 <div class="campos"><label>Articulação<select id="bone"><option value="">Mover retrato</option><option value="0">Cabeça</option><option value="1">Peito</option><option value="2">Cintura</option></select></label><label>Malha<select id="mesh"><option>6</option><option selected>10</option><option>14</option></select></label><label>Respiração<input type="range" id="breath" max="24" value="9"></label><label>Balanço de cabelo<input type="range" id="wave" max="30" value="9"></label><label>Brilho<input type="range" id="glow" max="40" value="10"></label></div>
 <div class="botoes"><button id="anim" class="btn">Animar</button><button id="webm" class="mini">Exportar loop · WebM</button></div><p>O mapa usa o PNG estático. O vídeo de quatro segundos pode ser usado em mesas compatíveis.</p></article>
 <article><h2>Meus tokens</h2><div class="cartoes" id="gallery"></div></article>`;
  const c = $("#token"),
    ctx = c.getContext("2d"),
    base = document.createElement("canvas");
  base.width = base.height = 512;
  let bones = [
      [256, 130],
      [256, 270],
      [256, 420],
    ],
    moving = false,
    drag,
    im;
  const val = (s) => +$("#" + s).value;
  function prepare() {
    if (!source) return;
    im = cut(source, val("cut"));
    paint();
  }
  function frame(t, clean = false) {
    const pulse = Math.sin(t),
      type = $("#style").value,
      color = $("#color").value;
    ctx.clearRect(0, 0, 512, 512);
    ctx.save();
    if (type !== "Livre") {
      ctx.beginPath();
      ctx.arc(256, 256, 239, 0, Math.PI * 2);
      ctx.clip();
    }
    if (t === 0) ctx.drawImage(base, 0, 0);
    else {
      const m = val("mesh"),
        grid = [];
      for (let y = 0; y <= m; y++) {
        const row = [];
        for (let x = 0; x <= m; x++) {
          const X = (x * 512) / m,
            Y = (y * 512) / m;
          let u = X,
            v = Y;
          bones.forEach(([bx, by], j) => {
            const w = Math.exp(-((X - bx) ** 2 + (Y - by) ** 2) / (j === 0 ? 18500 : 28000));
            const amp = val("breath") * pulse * w;
            if (j === 0) {
              u += (Math.sin(t + Y * 0.012) * w * val("wave") * (X - bx)) / 100;
              v -= amp * 0.55;
            }
            if (j === 1) {
              u += ((X - bx) * amp) / 145;
              v -= amp * 0.8;
            }
            if (j === 2) {
              u += w * val("wave") * 0.18 * pulse;
              v += amp * 0.22;
            }
          });
          row.push([X, Y, u, v]);
        }
        grid.push(row);
        if (y)
          for (let x = 1; x <= m; x++) {
            const prev = grid[y - 1];
            triangle(ctx, base, prev[x - 1], prev[x], row[x]);
            triangle(ctx, base, prev[x - 1], row[x], row[x - 1]);
          }
      }
    }
    ctx.restore();
    if (type !== "Livre") {
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = t ? (val("glow") * (1 + pulse)) / 2 : 0;
      function ring(r, w, col) {
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.arc(256, 256, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ring(239, 21, "#231425");
      ring(239, 15, color);
      ring(246, 2, "#fff1c2");
      if (type === "Runas") {
        ctx.setLineDash([5, 13]);
        ring(239, 10, "#35162d");
      }
      if (type === "Energia") {
        ctx.setLineDash([50, 13]);
        ctx.lineDashOffset = (t * 63) / Math.PI / 2;
        ring(239, 6, "white");
      }
      ctx.restore();
    }
    if (!clean && $("#bone").value !== "") {
      ctx.beginPath();
      bones.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#1ff";
      ctx.stroke();
      bones.forEach(([x, y], i) => {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fillStyle = i === val("bone") ? "gold" : "cyan";
        ctx.fill();
      });
    }
  }
  function paint() {
    const b = base.getContext("2d");
    b.clearRect(0, 0, 512, 512);
    if (im) {
      const z = (val("zoom") * 5.12) / Math.min(im.width, im.height);
      b.drawImage(
        im,
        256 + px - (im.width * z) / 2,
        256 + py - (im.height * z) / 2,
        im.width * z,
        im.height * z,
      );
    } else {
      b.fillStyle = "#211922";
      b.fillRect(0, 0, 512, 512);
      b.fillStyle = "#ffce84";
      b.font = "bold 185px Georgia";
      b.textAlign = "center";
      b.fillText(($("#tname").value || "★")[0].toUpperCase(), 256, 317);
    }
    frame(0);
  }
  $("#area input[type=file]").onchange = async (ev) => {
    try {
      source = await bitmap(ev.target.files[0], 1024);
      px = py = 0;
      prepare();
    } catch (err) {
      notice(err.message);
    }
  };
  $("#cut").onchange = prepare;
  for (const id of ["zoom", "color", "style", "bone", "tname"]) $("#" + id).oninput = paint;
  function point(ev) {
    const r = c.getBoundingClientRect();
    return [((ev.clientX - r.left) * 512) / r.width, ((ev.clientY - r.top) * 512) / r.height];
  }
  c.onpointerdown = (ev) => {
    c.setPointerCapture(ev.pointerId);
    drag = point(ev);
    c.onpointermove(ev);
  };
  c.onpointermove = (ev) => {
    if (!drag) return;
    const p = point(ev);
    if ($("#bone").value !== "") bones[val("bone")] = p;
    else {
      px += p[0] - drag[0];
      py += p[1] - drag[1];
    }
    drag = p;
    paint();
  };
  c.onlostpointercapture = () => (drag = null);
  function render() {
    frame(((performance.now() % 4000) * Math.PI) / 2000);
    raf = requestAnimationFrame(render);
  }
  function toggle() {
    moving = !moving;
    $("#anim").textContent = moving ? "Pausar" : "Animar";
    if (moving) render();
    else {
      cancelAnimationFrame(raf);
      paint();
    }
  }
  $("#anim").onclick = toggle;
  $("#webm").onclick = () => {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported("video/webm"))
      return notice("Exportação WebM indisponível neste navegador.");
    $("#bone").value = "";
    if (!moving) toggle();
    const btn = $("#webm");
    btn.disabled = true;
    btn.textContent = "Gravando…";
    const stream = c.captureStream(25),
      chunks = [];
    const r = (recorder = new MediaRecorder(stream, { mimeType: "video/webm" }));
    r.ondataavailable = (x) => chunks.push(x.data);
    r.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (!btn.isConnected) return;
      const u = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
      download(u, "token.webm");
      setTimeout(() => URL.revokeObjectURL(u), 5000);
      btn.disabled = false;
      btn.textContent = "Exportar loop · WebM";
    };
    r.start();
    setTimeout(() => {
      if (r.state === "recording") r.stop();
    }, 4000);
  };
  const png = () => {
    frame(0, true);
    const url = c.toDataURL();
    paint();
    return url;
  };
  $("#png").onclick = () => download(png(), "token.png");
  $("#keep").onclick = async () => {
    const small = document.createElement("canvas");
    small.width = small.height = 128;
    const src = png();
    small.getContext("2d").drawImage(await image(src), 0, 0, 128, 128);
    const id = uid();
    await put(id, src);
    list.push({ id, name: $("#tname").value || "Token", src: small.toDataURL("image/webp", 0.85) });
    await put("tokens", list);
    gallery();
    notice("Token disponível no mapa.");
  };
  function gallery() {
    const el = $("#gallery");
    el.replaceChildren();
    for (const t of list) {
      const d = document.createElement("div");
      d.className = "pilha";
      d.innerHTML =
        '<img width="100" alt="" src="' +
        t.src +
        '"><b>' +
        e(t.name) +
        '</b><button class="mini">Baixar</button><button class="mini">Excluir</button>';
      d.querySelector("button").onclick = async () => download(await get(t.id), "token.png");
      d.lastChild.onclick = async () => {
        if (confirm("Remover este token da galeria?")) {
          await cofre.keep("tokens/"+t.id,{item:t,original:await get(t.id),title:t.name},"Lixeira")
          list.splice(list.indexOf(t), 1);
          put("tokens", list);
          remove(t.id);
          gallery();
        }
      };
      el.append(d);
    }
    if (!list.length) el.textContent = "Guarde seu primeiro token para usar no mapa.";
  }
  prepare();
  paint();
  gallery();
}
