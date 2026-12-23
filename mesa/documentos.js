import { objects, citations, sourceURL } from "./objetos.js?v=mesa12";
import { loadPhotos, hasPhoto, photoCredit } from "./fotos.js?v=mesa12";
import {
  $,
  area,
  bitmap,
  data,
  download,
  escape as esc,
  get,
  image,
  load,
  notice,
  options,
  put,
  readFile,
  suffix,
  uid,
} from "./base.js?v=17";
import { loadMaterials } from "./materiais.js?v=mesa12";
import { themes, formats, medieval, catalogFor, model, marks, decorate, finish } from "./modelos.js?v=mesa12";
const W = 794;
const fonts = {
  Fell: "Inscrição · IM Fell",
  Cinzel: "Romana · Cinzel",
  Unifraktur: "Gótica · Unifraktur",
  Lora: "Livro · Lora",
  Elite: "Máquina · Special Elite",
  Tinos: "Jornal · Tinos",
  Chakra: "Futurista · Chakra",
  Bangers: "Quadrinhos · Bangers",
  DM: "Moderna · DM",
  monospace: "Terminal",
};
const papers = {
  parchment: ["Pergaminho", "#ead2a1", "#432417"],
  file: ["Arquivo", "#eee9d8", "#242224"],
  night: ["Terminal", "#0b1b21", "#92ffe3"],
  white: ["Folha branca", "#ffffff", "#181619"],
};
const names = {
  text: "Texto",
  stamp: "Carimbo",
  pic: "Imagem",
  bar: "Faixa",
  circle: "Círculo",
  line: "Linha",
  symbol: "Símbolo",
};
const filters = {
  none: "Original",
  "grayscale(1)": "Preto e branco",
  "sepia(1)": "Sépia",
  "contrast(1.8) grayscale(1)": "Fotocópia",
  "invert(1)": "Negativo",
  "blur(4px)": "Desfoque",
  "hue-rotate(145deg) saturate(2)": "Neon",
};
const symbols = "✦ ☾ ☀ ✧ ⚔ ⚜ ☠ ⚡ ♛ ♠ ♦ ♣ ♥ ⚙ ☣ ☢ ⌖ ✠ ⚕ ✡ ★ ◈ ✵ ✷".split(" ");
const layer = (
  type,
  x,
  y,
  w,
  size,
  text = "",
  font = "Lora",
  color = "#432417",
  angle = 0,
  align = "center",
) => ({ type, x, y, w, size, text, font, color, angle, align, alpha: 100, filter: "none" });
function template(p) {
  const ink = papers[p][2];
  let items = [];
  if (p === "parchment")
    items = [
      layer("symbol", 277, 92, 240, 102, "⚜"),
      layer("text", 70, 252, 654, 23, "P E L A   O R D E M   D A   C O R O A", "Fell"),
      layer("text", 40, 317, 714, 61, "O último farol", "Cinzel"),
      layer("line", 241, 434, 312, 2),
      layer(
        "text",
        110,
        492,
        574,
        30,
        "A quem encontrar esta carta,\n\nO farol de Pedra Alta apagou há três noites. Desde então, os barcos voltam ao porto sem tripulação.\n\nLeve a chave de bronze até a ilha antes que a maré suba.",
        "Lora",
        ink,
        0,
        "left",
      ),
      layer("text", 73, 912, 444, 45, "Capitã Helena", "Unifraktur"),
      layer("circle", 530, 862, 135, 6, "", "DM", "#862e22"),
      layer("symbol", 529, 882, 137, 73, "✵", "DM", "#862e22"),
    ];
  if (p === "file")
    items = [
      layer("text", 84, 86, 626, 22, "NÚCLEO DE INVESTIGAÇÃO     /     013", "Elite", ink, 0, "left"),
      layer("line", 84, 141, 626, 3, "", "DM", ink),
      layer("text", 84, 192, 626, 58, "Caso do elevador", "Tinos", ink, 0, "left"),
      layer(
        "text",
        84,
        326,
        626,
        27,
        "Registro de ocorrência\n\n03h17 – A cabine chegou ao subsolo. O prédio só possui térreo e oito andares.\n\n03h19 – A câmera registrou a entrada de uma pessoa identificada como\n\n\nO áudio foi removido do arquivo.",
        "Elite",
        ink,
        0,
        "left",
      ),
      layer("bar", 85, 642, 390, 30, "", "DM", ink),
      layer("stamp", 346, 890, 353, 37, "CONFIDENCIAL", "Elite", "#962723", -9),
    ];
  if (p === "night")
    items = [
      layer("text", 75, 93, 644, 23, "VÉRTICE    //    SISTEMA DE SEGURANÇA", "monospace", ink, 0, "left"),
      layer("symbol", 222, 223, 350, 158, "☣", "DM", "#ff777b"),
      layer("text", 57, 465, 680, 52, "ACESSO RESTRITO", "Chakra", ink),
      layer(
        "text",
        93,
        627,
        608,
        30,
        "> Setor 07  /  Laboratório\n> Falha de contenção\n> Sinal perdido às 23h54\n\n> Aguardando instruções_",
        "monospace",
        ink,
        0,
        "left",
      ),
    ];
  return {
    id: uid(),
    title: {
      parchment: "O último farol",
      file: "Caso do elevador",
      night: "Acesso restrito",
      white: "Meu documento",
    }[p],
    paper: p,
    age: p === "parchment" ? 60 : p === "white" ? 0 : 15,
    frame: p !== "white",
    items,
  };
}
function background(d) {
  const H = d.h || 1123;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d"),
    [, base, ink] = papers[d.paper];
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  if (d.age) {
    const grain = c.getImageData(0, 0, W, H);
    let seed = 311;
    for (let j = 0; j < grain.data.length; j += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = (seed / 2147483647 - 0.5) * d.age * 0.48;
      for (let k = j; k < j + 3; k++) grain.data[k] += v;
    }
    c.putImageData(grain, 0, 0);
    const shadow = c.createRadialGradient(W / 2, H / 2, 140, W / 2, H / 2, 668);
    shadow.addColorStop(0, "transparent");
    shadow.addColorStop(0.78, "#54250944");
    shadow.addColorStop(1, "#220c00ef");
    c.globalAlpha = d.age / 100;
    c.fillStyle = shadow;
    c.fillRect(0, 0, W, H);
    c.globalAlpha = 1;
  }
  if (d.frame) {
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.strokeRect(33, 33, W - 66, H - 66);
    c.lineWidth = 1;
    c.strokeRect(41, 41, W - 82, H - 82);
    for (const x of [37, W - 37])
      for (const y of [37, H - 37]) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.PI / 4);
        c.fillStyle = ink;
        c.fillRect(-9, -9, 18, 18);
        c.restore();
      }
  }
  decorate(c, d);
  return canvas;
}
function wrap(c, s, w) {
  const lines = [];
  for (const paragraph of s.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      if (line && c.measureText(line + " " + word).width > w) {
        lines.push(line);
        line = "";
      }
      if (line) line += " ";
      for (const char of word) {
        if (line && c.measureText(line + char).width > w) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    lines.push(line);
  }
  return lines;
}
function paint(ctx, p, images, selected) {
  ctx.save();
  ctx.font = p.size + "px " + p.font + ', "DejaVu Sans", serif';
  const text = ["text", "stamp", "symbol"].includes(p.type),
    stamp = p.type === "stamp";
  const lines = text ? wrap(ctx, p.text, p.w - (stamp ? 28 : 0)) : [];
  const h = text
    ? lines.length * p.size * 1.34 + (stamp ? 24 : 0)
    : p.type === "pic"
      ? p.w * p.ratio
      : p.type === "circle"
        ? p.w
        : p.size;
  const x = p.x + p.w / 2,
    y = p.y + h / 2,
    r = (p.angle * Math.PI) / 180;
  ctx.translate(x, y);
  ctx.rotate(r);
  ctx.translate(-p.w / 2, -h / 2);
  ctx.globalAlpha = p.alpha / 100;
  ctx.fillStyle = ctx.strokeStyle = p.color;
  if (text) {
    ctx.textBaseline = "middle";
    ctx.textAlign = p.align;
    const offset = stamp ? 14 : 0;
    lines.forEach((line, i) =>
      ctx.fillText(
        line,
        p.align === "left" ? offset : p.align === "right" ? p.w - offset : p.w / 2,
        (stamp ? 12 : 0) + (i + 0.53) * p.size * 1.34,
        p.w - 2 * offset,
      ),
    );
    if (stamp) {
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, p.w - 4, h - 4);
      ctx.lineWidth = 1;
      ctx.strokeRect(8, 8, p.w - 16, h - 16);
    }
  } else if (p.type === "pic") {
    if (images.has(p.src)) {
      if (p.blend === "multiply") ctx.globalCompositeOperation = "multiply";
      ctx.filter = p.filter;
      const im = images.get(p.src);
      const scale = Math.max(p.w / im.width, h / im.height) * (p.zoom || 1);
      ctx.beginPath();
      ctx.rect(0, 0, p.w, h);
      ctx.clip();
      ctx.drawImage(
        im,
        ((p.w - im.width * scale) * (p.panX ?? 50)) / 100,
        ((h - im.height * scale) * (p.panY ?? 50)) / 100,
        im.width * scale,
        im.height * scale,
      );
      ctx.filter = "none";
      ctx.globalCompositeOperation = "source-over";
    } else if (p.slot) {
      const g = ctx.createRadialGradient(
        p.w * 0.45,
        h * 0.35,
        0,
        p.w * 0.5,
        h * 0.5,
        Math.max(p.w, h) * 0.76,
      );
      g.addColorStop(0, "#524c47");
      g.addColorStop(1, "#171619");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, p.w, h);
      ctx.save();
      ctx.strokeStyle = "#f6e5cc66";
      ctx.lineWidth = 1;
      ctx.strokeRect(6, 6, p.w - 12, h - 12);
      ctx.restore();
      ctx.fillStyle = "#fff7dd";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = Math.min(56, h / 4, p.w / 4) + "px DM";
      ctx.fillText("+", p.w / 2, h * 0.45);
      ctx.font = Math.min(23, h / 8, p.w / 10) + "px DM";
      ctx.fillText("Inserir foto", p.w / 2, h * 0.57);
    }
  } else if (p.type === "circle") {
    ctx.beginPath();
    ctx.arc(p.w / 2, h / 2, p.w / 2, 0, Math.PI * 2);
    ctx.lineWidth = p.size;
    ctx.stroke();
  } else if (p.radius) {
    ctx.shadowColor = "#1510162e";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.beginPath();
    ctx.roundRect(0, 0, p.w, h, p.radius);
    ctx.fill();
  } else ctx.fillRect(0, 0, p.w, h);
  if (selected) {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#077dde";
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.strokeRect(-5, -5, p.w + 10, h + 10);
  }
  ctx.restore();
  return (a, b) =>
    Math.abs((a - x) * Math.cos(r) + (b - y) * Math.sin(r)) < p.w / 2 + 4 &&
    Math.abs((b - y) * Math.cos(r) - (a - x) * Math.sin(r)) < Math.max(14, h / 2);
}
export async function documents() {
  let H = 1123;
  const key = "documentos";
  let drafts = (await get(key)) || [];
  const requested = new URLSearchParams(location.search).get("sistema");
  const universe = requested || data.system;
  const preference = "galeria/" + universe + suffix;
  const last = await get(preference);
  if (location.hash !== "#documentos") return;
  const current = last || universe;
  const start = medieval(current) ? "parchment" : current === "cyberpunk" ? "night" : "file";
  let d = drafts.find((doc) => doc.system === current || !doc.system) || {
      ...template(start),
      system: current,
    },
    sel = -1,
    paper,
    hits = [],
    drag,
    undo = [],
    redo = [],
    editing = null;
  const images = new Map();
  area.innerHTML = `<article id="studio">
 <div class="botoes"><input id="docTitle" maxlength="90" aria-label="Nome do documento"><select id="draft" aria-label="Abrir rascunho"></select><button class="mini" id="saveDoc">Salvar</button><button class="mini" id="delDoc">Excluir</button></div>
 <div class="botoes"><small>Novo documento</small><button class="btn" data-new="white">Folha em branco</button><button class="mini" data-new="parchment">Carta real</button><button class="mini" data-new="file">Dossiê</button><button class="mini" data-new="night">Terminal</button></div>
 <details id="catalog"><summary>Galeria de modelos</summary>
 <div class="campos"><label>Universo<select id="themeDoc">${options(Object.fromEntries(Object.entries(themes).map(([k, t]) => [k, t[0]])))}</select></label>
 <label>Categoria<select id="categoryDoc"><option value="">Todas</option></select></label>
 <label>Nível do cartão de acesso<select id="passLevel">${Array.from({ length: 10 }, (_, i) => "<option>" + (i + 1) + "</option>").join("")}</select></label>
 <label>Buscar modelo<input type="search" id="searchDoc" placeholder="Nome do modelo…"></label></div>
 <div id="shelfDoc"></div></details>
 <div class="docGrid">
 <div class="previewDoc">
 <div class="linha"><small id="formatDoc"></small><label>Bancada<select id="materialDesk"><option value="brown_leather">Couro</option><option value="metal_plate">Metal</option><option value="plywood">Madeira</option><option value="grey_plaster_02">Gesso</option></select></label><div class="botoes"><button class="mini" id="undo">Desfazer</button><button class="mini" id="redo">Refazer</button></div></div>
 <div class="desk"><canvas width="1588" height="2246" aria-label="Documento A4. Selecione e arraste os elementos ou use o menu de camadas."></canvas></div>
 <small id="savedDoc">Arraste os elementos para posicionar. Rascunhos privados neste navegador.</small>
 <div class="botoes"><button class="btn" id="asPDF">Baixar PDF</button><button class="mini" id="asPNG">PNG</button><button class="mini" id="asBook">Guardar na biblioteca</button><button class="mini" id="creditsDoc" hidden>Baixar créditos</button></div>
 </div>
 <div class="toolsDoc"><h3>Inserir</h3>
 <div class="botoes">${["text", "pic", "stamp", "circle", "line", "bar"].map((k) => '<button class="mini" data-add="' + k + '">' + names[k] + "</button>").join("")}</div>
 <details id="objectShelf"></details>
 <div hidden id="choosePic">${readFile}</div>
 <details><summary>Símbolos</summary><div class="signs">${symbols.map((s) => "<button>" + s + "</button>").join("")}</div></details>
 <label>Camadas<select id="layers"></select></label>
 <div id="properties"></div>
 <details open><summary>Página</summary>
 <div id="photoBackground" hidden>
 <label class="botoes"><input type="checkbox" id="real"> Fundo fotográfico</label>
 <label id="zoomBg">Zoom do fundo<input type="range" id="fotoZoom" min="100" max="190"></label>
 <a class="fonte-foto" href="assets/objetos/creditos.txt" target="_blank" rel="noopener">Créditos das fotografias ↗</a>
 </div>
 <label>Papel<select id="paper">${options(Object.fromEntries(Object.entries(papers).map(([k, v]) => [k, v[0]])))}</select></label>
 <label>Acabamento<select id="markDoc">${options(marks)}</select></label><label>Desgaste<input id="age" type="range"></label>
 <label class="botoes"><input type="checkbox" id="frame"> Moldura</label>
 </details></div></div></article>`;
  const material = $("#materialDesk");
  material.value = localStorage.getItem("hubpg-bancada") || "brown_leather";
  material.onchange = () => {
    $("#studio").style.setProperty("--bancada", "url(" + new URL("assets/materiais/" + material.value + ".webp", document.baseURI).href + ")");
    localStorage.setItem("hubpg-bancada", material.value);
  };
  material.onchange();
  const canvas = $("#studio .desk canvas"),
    status = $("#savedDoc");
  function draw(target = canvas) {
    const ctx = target.getContext("2d");
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.drawImage(paper, 0, 0);
    const hit = d.items.map((p, i) => paint(ctx, p, images, target === canvas && sel === i));
    finish(ctx, d);
    if (target === canvas) {
      hits = hit;
      $("#creditsDoc").hidden = !citations(d, photoCredit(d));
    }
  }
  function selectDraft() {
    $("#draft").innerHTML =
      '<option value="">Abrir rascunho…</option>' +
      options(Object.fromEntries(drafts.map((v) => [v.id, v.title || "Sem título"])));
  }
  async function save() {
    if (!canvas.isConnected) return;
    drafts = [d, ...drafts.filter((x) => x.id !== d.id)];
    selectDraft();
    status.textContent = "Salvando…";
    try {
      await put(key, drafts);
      status.textContent = "Rascunho privado salvo neste navegador.";
    } catch {
      status.textContent = "Sem espaço para salvar. Exporte o documento antes de sair.";
    }
  }
  function updateHistory() {
    $("#undo").disabled = !undo.length;
    $("#redo").disabled = !redo.length;
  }
  function before(control) {
    if (control && editing === control) return;
    editing = control;
    undo.push(structuredClone(d));
    if (undo.length > 30) undo.shift();
    redo = [];
    updateHistory();
  }
  function sync() {
    H = d.h || 1123;
    canvas.height = 2 * H;
    canvas.style.width = "min(100%," + (68 * W) / H + "vh)";
    $("#markDoc").value = d.mark || "none";
    const fmt = formats.find((f) => f.id === d.kind);
    $("#formatDoc").textContent = fmt
      ? fmt.label + " · " + themes[d.system][0] + " · " + (d.mm || 210) + " mm"
      : "A4 · 210 × 297 mm";
    canvas.setAttribute(
      "aria-label",
      $("#formatDoc").textContent + ". Arraste as camadas ou selecione na lista.",
    );
    paper = background(d);
    $("#paper").value = d.paper;
    $("#age").value = d.age;
    $("#frame").checked = d.frame;
    $("#photoBackground").hidden = !hasPhoto(d);
    $("#real").checked = d.real !== false;
    $("#fotoZoom").value = d.fotoZoom || 100;
    $("#zoomBg").hidden = d.real === false || photoCredit(d).startsWith("parchment.");
    $("#docTitle").value = d.title;
    updateHistory();
    controls();
    draw();
  }
  function change(fn) {
    before();
    fn();
    controls();
    draw();
    save();
  }
  function history(from, to) {
    if (!from.length) return;
    to.push(d);
    d = from.pop();
    sel = -1;
    editing = null;
    sync();
    save();
  }
  $("#undo").onclick = () => history(undo, redo);
  $("#redo").onclick = () => history(redo, undo);
  async function openDoc(doc) {
    const entries = await Promise.all(
      doc.items.filter((v) => v.src).map(async (v) => [v.src, await image(v.src)]),
    );
    if (!canvas.isConnected) return;
    images.clear();
    for (const [src, im] of entries) images.set(src, im);
    d = doc;
    sel = -1;
    undo = [];
    redo = [];
    editing = null;
    sync();
    save();
  }
  const theme = $("#themeDoc"),
    kind = $("#categoryDoc"),
    shelf = $("#shelfDoc");
  theme.value = Object.hasOwn(themes, current) ? current : "livre";
  const resetObjects = objects(
    $("#objectShelf"),
    async (blob, ref, doc) => {
      const im = await bitmap(blob, 1600);
      if (d !== doc || !canvas.isConnected) return;
      const src = im.toDataURL("image/webp", 0.94),
        ratio = im.height / im.width;
      images.set(src, im);
      const w = Math.min(510, (H * 0.66) / ratio);
      add("pic", "", { src, w, ref, ratio, x: (W - w) / 2, y: (H - w * ratio) / 2 });
    },
    () => d,
    () => medieval(theme.value),
  );
  let models;
  function updateCatalog() {
    resetObjects();
    models = catalogFor(theme.value);
    $("#catalog summary").textContent =
      "Galeria de modelos · " + themes[theme.value][0] + " · " + models.length + " opções";
    kind.replaceChildren(new Option("Todas", ""));
    for (const section of new Set(models.map((v) => v.section))) kind.add(new Option(section, section));
    $("#searchDoc").value = "";
    $("#passLevel").parentElement.hidden = !models.some((v) => v.id === "pass");
    for (const key of ["night", "file"]) $('[data-new="' + key + '"]').hidden = medieval(theme.value);
    $('[data-new="parchment"]').hidden = theme.value === "cyberpunk";
    if ($("#catalog").open) gallery();
  }
  updateCatalog();
  function gallery() {
    const query = $("#searchDoc").value.toLocaleLowerCase();
    shelf.replaceChildren();
    for (const f of models) {
      if ((kind.value !== f.section && kind.value) || !f.label.toLocaleLowerCase().includes(query)) continue;
      const doc = model(f.id, theme.value, $("#passLevel").value);
      const b = document.createElement("button");
      b.dataset.model = f.id;
      const thumb = document.createElement("canvas");
      thumb.width = 228;
      thumb.height = Math.round((f.h * 228) / W);
      const c = thumb.getContext("2d");
      c.scale(228 / W, 228 / W);
      c.fillStyle = papers[doc.paper][1];
      c.fillRect(0, 0, W, f.h);
      decorate(c, doc);
      for (const p of doc.items) paint(c, p, images, false);
      finish(c, doc);
      b.append(thumb, f.label);
      shelf.append(b);
      b.onclick = async () => {
        await openDoc(doc);
        $("#catalog").open = false;
        $("#studio").scrollIntoView({ block: "start" });
      };
    }
    if (!shelf.children.length) shelf.textContent = "Nenhum modelo encontrado.";
  }
  $("#catalog").ontoggle = () => {
    if ($("#catalog").open) gallery();
  };
  theme.onchange = () => {
    updateCatalog();
    put(preference, theme.value).catch(() => notice("Não foi possível guardar a preferência da galeria."));
  };
  kind.onchange = $("#passLevel").onchange = $("#searchDoc").oninput = gallery;

  $("#draft").onchange = (ev) => {
    const doc = drafts.find((v) => v.id === ev.target.value);
    if (doc) openDoc(doc);
  };
  $("#saveDoc").onclick = save;
  $("#delDoc").onclick = async () => {
    if (!confirm("Mover o rascunho “" + d.title + "” para a lixeira local? A exclusão também será sincronizada se a conta estiver conectada.")) return;
    await cofre.keep("doc/"+d.id,d,"Lixeira");
    drafts = drafts.filter((v) => v.id !== d.id);
    await put(key,drafts);
    openDoc(drafts[0] || template("white"));
  };
  for (const btn of area.querySelectorAll("[data-new]"))
    btn.onclick = () => openDoc({ ...template(btn.dataset.new), system: theme.value });
  function bind(el, fn) {
    el.oninput = () => {
      before(el);
      fn(el.type === "checkbox" ? el.checked : el.type === "range" ? +el.value : el.value);
      draw();
      save();
    };
    el.onchange = () => (editing = null);
  }
  bind($("#markDoc"), (v) => (d.mark = v));
  bind($("#docTitle"), (v) => (d.title = v));
  for (const field of ["paper", "age", "frame", "real", "fotoZoom"])
    bind($("#" + field), (v) => {
      d[field] = v;
      if (field === "real") $("#zoomBg").hidden = !v || photoCredit(d).startsWith("parchment.");
      paper = background(d);
    });
  function add(kind, text, extra = {}) {
    const n = d.items.length;
    const item = layer(
      kind,
      117,
      Math.min(H * 0.4, 260 + 39 * n),
      560,
      32,
      text || "Novo texto",
      "Lora",
      papers[d.paper][2],
    );
    if (kind === "stamp")
      Object.assign(item, { text: "RESTRITO", angle: -7, font: "Elite", color: "#b53934", w: 288, x: 253 });
    if (kind === "circle") Object.assign(item, { w: 185, x: 305, size: 5 });
    if (kind === "line") item.size = 3;
    if (kind === "symbol") Object.assign(item, { size: 90, w: 200, x: 297, font: "DM" });
    change(() => {
      sel = d.items.push(Object.assign(item, extra)) - 1;
    });
    if (["text", "stamp"].includes(kind)) $("#properties textarea").select();
  }
  let replacing = null;
  const file = $("#choosePic input");
  function choosePhoto(p = null) {
    replacing = p;
    file.click();
  }
  file.onchange = async () => {
    const doc = d,
      replace = replacing;
    try {
      const im = await bitmap(file.files[0], 1600),
        src = im.toDataURL("image/webp", 0.94),
        ratio = im.height / im.width;
      if (d !== doc || !canvas.isConnected) return;
      images.set(src, im);
      if (replace && d.items.includes(replace)) {
        change(() => Object.assign(replace, { src, ref: null, panX: 50, panY: 50, zoom: 1 }));
        return;
      }
      const w = Math.min(520, (H * 0.77) / ratio);
      add("pic", "", { src, w, x: (W - w) / 2, ratio, y: (H - w * ratio) / 2 });
    } catch {
      notice("Use uma imagem PNG, JPEG ou WebP de até 18 MB.");
    } finally {
      file.value = "";
    }
  };
  for (const b of area.querySelectorAll("[data-add]"))
    b.onclick = () => (b.dataset.add === "pic" ? choosePhoto() : add(b.dataset.add));
  for (const b of area.querySelectorAll(".signs button")) b.onclick = () => add("symbol", b.textContent);
  function layers() {
    $("#layers").innerHTML =
      '<option value="-1">Página · sem seleção</option>' +
      d.items
        .map(
          (v, i) =>
            '<option value="' +
            i +
            '">' +
            (i + 1) +
            " · " +
            names[v.type] +
            " " +
            esc(
              v.type === "text" || v.type === "stamp" || v.type === "symbol"
                ? v.text.slice(0, 22)
                : v.ref?.name?.slice(0, 22) || "",
            ) +
            "</option>",
        )
        .reverse()
        .join("");
    $("#layers").value = sel;
  }
  $("#layers").onchange = (ev) => {
    sel = +ev.target.value;
    controls();
    draw();
  };
  function controls() {
    layers();
    const box = $("#properties"),
      p = d.items[sel];
    if (!p) {
      box.innerHTML = "<p>Selecione um elemento na folha ou na lista para editar.</p>";
      return;
    }
    if (p.type === "pic") {
      p.panX ??= 50;
      p.panY ??= 50;
      p.zoom ??= 1;
    }
    const text = ["text", "symbol", "stamp"].includes(p.type);
    const range = (field, label, min, max) =>
      "<label>" +
      label +
      '<input data-prop="' +
      field +
      '" type="range" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      p[field] +
      '"></label>';
    box.innerHTML =
      (text
        ? `<label>Conteúdo<textarea data-prop="text" rows="4" maxlength="5000">${esc(p.text)}</textarea></label><label>Fonte<select data-prop="font">${options(fonts, p.font)}</select></label><label>Alinhamento<select data-prop="align">${options({ left: "Esquerda", center: "Centro", right: "Direita" }, p.align)}</select></label>`
        : "") +
      (p.type === "pic"
        ? '<button class="mini" id="replacePhoto">Trocar imagem</button>' +
          range("zoom", "Zoom", 1, 5) +
          range("panX", "Horizontal", 0, 100) +
          range("panY", "Vertical", 0, 100) +
          '<label>Efeito<select data-prop="filter">' +
          options(filters, p.filter) +
          '</select></label><label>Composição<select data-prop="blend">' +
          options({ normal: "Normal", multiply: "Misturar com o papel" }, p.blend || "normal") +
          "</select></label>"
        : '<label>Cor<input type="color" data-prop="color" value="' +
          p.color +
          '"></label>' +
          range("size", text ? "Tamanho" : "Espessura", text ? 8 : 1, 200)) +
      range("w", "Largura", 34, W) +
      range("angle", "Rotação", -180, 180) +
      range("alpha", "Opacidade", 0, 100) +
      '<div class="botoes"><button class="mini" id="front">Subir</button><button class="mini" id="back">Descer</button><button class="mini" id="center">Centralizar</button><button class="mini" id="copy">Duplicar</button><button class="mini" id="erase">Remover</button></div>';
    if (p.type === "pic") {
      $("#replacePhoto").onclick = () => choosePhoto(p);
      if (p.ref) {
        const credit = document.createElement("a");
        credit.className = "fonte-foto";
        credit.href = sourceURL(p.ref);
        credit.rel = "noopener";
        credit.target = "_blank";
        credit.textContent = p.ref.license + " · Autoria e fonte ↗";
        box.prepend(credit);
      }
      box.querySelector("[data-prop=zoom]").step = 0.05;
    }
    for (const el of box.querySelectorAll("[data-prop]"))
      bind(el, (v) => {
        p[el.dataset.prop] = v;
        if (el.dataset.prop === "text") layers();
      });
    $("#front").disabled = sel === d.items.length - 1;
    $("#back").disabled = !sel;
    function shift(delta) {
      change(() => {
        d.items.splice(sel, 1);
        sel += delta;
        d.items.splice(sel, 0, p);
      });
    }
    $("#front").onclick = () => shift(1);
    $("#back").onclick = () => shift(-1);
    $("#center").onclick = () =>
      change(() => {
        p.x = (W - p.w) / 2;
      });
    $("#copy").onclick = () =>
      change(() => {
        sel = d.items.push({ ...p, x: p.x + 15, y: p.y + 15 }) - 1;
      });
    $("#erase").onclick = () =>
      change(() => {
        d.items.splice(sel, 1);
        sel = -1;
      });
  }
  function point(ev) {
    const b = canvas.getBoundingClientRect();
    return [((ev.clientX - b.left) * W) / b.width, ((ev.clientY - b.top) * H) / b.height];
  }
  canvas.onpointerdown = (ev) => {
    const [x, y] = point(ev);
    sel = hits.findLastIndex((fn) => fn(x, y));
    controls();
    draw();
    if (sel < 0) return;
    if (d.items[sel].slot && !d.items[sel].src) {
      choosePhoto(d.items[sel]);
      return;
    }
    canvas.setPointerCapture(ev.pointerId);
    drag = { x, y, p: { ...d.items[sel] }, changed: false };
  };
  canvas.onpointermove = (ev) => {
    if (!drag) return;
    const [x, y] = point(ev);
    if (!drag.changed) {
      before();
      drag.changed = true;
    }
    const p = d.items[sel];
    p.x = Math.max(12 - p.w, Math.min(W - 12, drag.p.x + x - drag.x));
    p.y = Math.max(-5, Math.min(H - 12, drag.p.y + y - drag.y));
    if (Math.abs(p.x + p.w / 2 - W / 2) < 6) p.x = (W - p.w) / 2;
    draw();
  };
  canvas.onlostpointercapture = () => {
    if (drag?.changed) save();
    drag = null;
  };
  async function output(mode) {
    const title = d.title.trim() || "Documento";
    const system = d.system || data.system,
      width = ((d.mm || 210) * 72) / 25.4,
      size = d.h ? [width, (width * d.h) / W] : [595.28, 841.89];
    const credit = citations(d, photoCredit(d));
    const target = document.createElement("canvas");
    target.width = canvas.width;
    target.height = canvas.height;
    draw(target);
    try {
      let blob = await new Promise((ok) => target.toBlob(ok));
      if (mode !== "png") {
        if (!window.PDFLib) await load("assets/vendor/pdf-lib.min.js");
        const pdf = await PDFLib.PDFDocument.create(),
          page = pdf.addPage(size);
        if (credit) pdf.setSubject(credit);
        page.drawImage(await pdf.embedPng(await blob.arrayBuffer()), { ...page.getSize(), x: 0, y: 0 });
        blob = new Blob([await pdf.save()], { type: "application/pdf" });
      }
      if (mode === "book") {
        const books = (await get("livros")) || [],
          id = uid();
        await put(id, blob);
        await put("livros", [{ id, title, system, txt: false, fav: false, page: 1, note: "" }, ...books]);
        notice("PDF privado salvo. Abra a Biblioteca para ler ou publicar.");
        return;
      }
      const url = URL.createObjectURL(blob);
      download(url, title + "." + mode);
      setTimeout(() => URL.revokeObjectURL(url), 8000);
    } catch {
      notice("Não consegui exportar. Confira o espaço e tente de novo.");
    }
  }
  $("#creditsDoc").onclick = () => {
    const url = URL.createObjectURL(
      new Blob([citations(d, photoCredit(d))], { type: "text/plain;charset=utf-8" }),
    );
    download(url, "creditos.txt");
    setTimeout(() => URL.revokeObjectURL(url), 8000);
  };
  $("#asPNG").onclick = () => output("png");
  $("#asPDF").onclick = () => output("pdf");
  $("#asBook").onclick = () => output("book");
  await Promise.allSettled([
    loadMaterials(),
    loadPhotos(),
    ...Object.keys(fonts).map((font) => document.fonts.load("32px " + font)),
  ]);
  if (canvas.isConnected && $("#catalog").open) gallery();
  if (canvas.isConnected) await openDoc(d);
}
