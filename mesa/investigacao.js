import {
  $,
  area,
  notice,
  get,
  put,
  suffix,
  escape as e,
  uid,
  options,
  bitmap,
  readFile,
  form,
} from "./base.js?v=17";
import { gm, players, request, transmit, direct, roomOpen, spectator } from "./sala.js?v=17";
const key = "provas" + suffix,
  list = (await get(key)) || [];
const kinds = {
  file: "Arquivo do computador",
  mail: "E-mail",
  safe: "Cofre numérico",
  lock: "Fechadura",
  symbols: "Sequência de símbolos",
  circuit: "Circuito de luzes",
  puzzle: "Quebra-cabeça deslizante",
  uv: "Luz ultravioleta",
  heat: "Calor",
  scratch: "Rasura",
  overlay: "Sobreposição",
};
const hidden = ["uv", "heat", "scratch", "overlay"];
let remote = [],
  published = new Set(),
  overlay,
  whisper;
const publicCopy = () =>
  list
    .filter((x) => published.has(x.id))
    .map(({ id, name, kind, folder, hint, src, layer, answer }) => ({
      id,
      name,
      kind,
      folder,
      hint,
      src: kind === "puzzle" ? src : "",
      locked: !!answer,
    }));
window.addEventListener("hub-import", ({ detail }) => {
  if (detail.key !== key) return;
  list.splice(0, list.length, ...(detail.value || []));
  published.clear();
});
const publish = () => transmit("case", publicCopy());
function visions(level) {
  if (localStorage.getItem("hubpg-visoes") !== "1") return notice("Visões individuais desativadas.");
  overlay?.remove();
  whisper?.pause();
  if (!level) return;
  const box = (overlay = document.createElement("div"));
  box.className = "delirio";
  box.dataset.level = level;
  document.body.append(box);
  box.innerHTML = "<i></i>";
  if (level > 1) {
    whisper = new Audio("assets/sons/sussurros.mp3");
    whisper.volume = 0.45;
    whisper.play().catch(() => {});
  }
  setTimeout(() => box.remove(), 6500);
}
window.addEventListener("mesa-vision", (ev) => {
  if ([1, 2, 3].includes(ev.detail)) visions(ev.detail);
});
window.addEventListener("mesa-joined", publish);
window.addEventListener("mesa-exit", () => {
  remote = [];
  published.clear();
  overlay?.remove();
  whisper?.pause();
});
window.addEventListener("mesa-case", (ev) => {
  if (!Array.isArray(ev.detail) || gm()) return;
  remote = ev.detail;
  if ($("#pc")) investigation();
  else if (remote.length) notice("Há pistas em Investigar.");
});
function solve(x, v) {
  return !!x && String(v) === String(x.answer);
}
window.addEventListener("mesa-solve", ({ detail: { answer, id, name } }) => {
  if (!gm() || !published.has(answer?.key)) return;
  const card = list.find((x) => x.id === answer.key);
  if (!card) return;
  const ok = solve(card, answer.value);
  direct(id, "solved", ok ? { ...card, answer: undefined } : { error: "Combinação incorreta." });
  if (ok) notice(name + " abriu " + card.name);
});
addEventListener("mesa-solved", (ev) => (ev.detail?.error ? notice(ev.detail.error) : showSecret(ev.detail)));
function showSecret(x) {
  if (!x || typeof x.text !== "string") return;
  const d = document.createElement("dialog");
  d.className = "vault";
  d.innerHTML =
    '<button class="mini">Fechar</button><h2>' +
    e(x.name) +
    '</h2><div class="cluePage"><p>' +
    e(x.text) +
    "</p></div>";
  const page = d.querySelector(".cluePage");
  if (/^data:image\/webp;base64,/.test(x.src)) {
    const img = new Image();
    img.src = x.src;
    page.prepend(img);
  }
  d.querySelector("button").onclick = () => d.close();
  if (hidden.includes(x.kind)) {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 600;
    const ctx = c.getContext("2d");
    page.append(c);
    ctx.fillStyle = x.kind === "uv" ? "#151329" : "#b2a383";
    ctx.fillRect(0, 0, 800, 600);
    ctx.lineWidth = 22;
    ctx.strokeStyle = x.kind === "uv" ? "#241b48" : "#28201a";
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 24 * i);
      ctx.lineTo(800, 24 * i + Math.random() * 25);
      ctx.stroke();
    }
    const guide = document.createElement("p");
    guide.textContent = "Passe sobre o documento para revelar o texto.";
    d.insertBefore(guide, page);
    const reveal = (ev) => {
      const box = c.getBoundingClientRect(),
        x1 = (800 * (ev.clientX - box.left)) / box.width,
        y = (600 * (ev.clientY - box.top)) / box.height;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x1, y, x.kind === "scratch" ? 33 : 80, 0, 7);
      ctx.fillStyle = x.kind === "heat" ? "#0002" : "#000";
      ctx.fill();
    };
    if (x.kind === "overlay") {
      const img = new Image();
      if (/^data:image\/webp;base64,/.test(x.layer)) {
        img.onload = () => ctx.drawImage(img, 0, 0, 800, 600);
        img.src = x.layer;
      }
      const input = document.createElement("input");
      input.type = "range";
      input.value = 100;
      guide.textContent = "Transparência da camada";
      guide.append(input);
      input.oninput = () => (c.style.opacity = input.value / 100);
    } else {
      c.onpointermove = reveal;
      c.onpointerdown = reveal;
      if (x.kind === "uv") page.classList.add("uv");
    }
    const accessible = document.createElement("button");
    accessible.className = "mini";
    accessible.textContent = "Revelar tudo";
    accessible.onclick = () => c.remove();
    d.append(accessible);
  }
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
}
function inspect(x) {
  const box = $("#inspector");
  box.innerHTML =
    "<small>" +
    e(kinds[x.kind]) +
    "</small><h3>" +
    e(x.name) +
    "</h3><p>" +
    e(x.hint) +
    '</p><form id="unlock" class="botoes"><input maxlength="90" name="answer" autocomplete="off" placeholder="Combinação"><button class="btn">Abrir</button></form>';
  const f = $("#unlock"),
    field = f.elements.answer;
  field.hidden = !(x.locked || x.answer);
  if (x.kind === "safe") field.inputMode = "numeric";
  if (x.kind === "lock") {
    field.placeholder = "Código da fechadura";
    field.type = "password";
  }
  if (x.kind === "symbols") {
    field.readOnly = true;
    for (const ch of "☾✦◆♜☀♠⌫") {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mini";
      b.textContent = ch;
      b.onclick = () => (field.value = ch === "⌫" ? field.value.slice(0, -1) : field.value + ch);
      f.insertBefore(b, field);
    }
  }
  if (["puzzle", "circuit"].includes(x.kind)) {
    const tiles = document.createElement("div");
    tiles.className = "tileGrid";
    box.insertBefore(tiles, f);
    const puzzle = x.kind === "puzzle",
      arr = puzzle ? [1, 2, 3, 4, 0, 6, 7, 5, 8] : [1, 0, 1, 0, 0, 0, 1, 0, 1];
    field.hidden = true;
    const adjacent = (i, j) =>
      Math.abs((i % 3) - (j % 3)) + Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) === 1;
    function paint() {
      tiles.replaceChildren();
      arr.forEach((n, i) => {
        const b = document.createElement("button");
        b.className = "mini";
        b.textContent = puzzle ? n || " " : n ? "●" : "○";
        if (!puzzle) b.setAttribute("aria-pressed", !!n);
        if (puzzle && n && /^data:image\/webp;base64,/.test(x.src))
          b.style.background =
            'url("' +
            x.src +
            '") ' +
            ((n - 1) % 3) * 50 +
            "% " +
            Math.floor((n - 1) / 3) * 50 +
            "% / 300% 300%";
        b.onclick = () => {
          const j = arr.indexOf(0);
          if (puzzle) {
            if (adjacent(i, j)) [arr[i], arr[j]] = [arr[j], arr[i]];
          } else
            arr.forEach((v, k) => {
              if (k === i || adjacent(i, k)) arr[k] = 1 - v;
            });
          paint();
        };
        tiles.append(b);
      });
      field.value = arr.join("");
      f.querySelector("button").disabled = field.value !== (puzzle ? "123456780" : "111111111");
    }
    box
      .querySelector("p")
      .append(puzzle ? " Ordene de 1 a 8." : " Acenda as nove luzes. Cada botão alterna também os vizinhos.");
    paint();
  }
  f.onsubmit = (ev) => {
    ev.preventDefault();
    if (gm()) {
      if (solve(x, field.value)) showSecret(x);
      else notice("Combinação incorreta.");
    } else if (!spectator()) request("solve", { key: x.id, value: field.value });
  };
}
export function investigation() {
  const rows = gm() ? list : remote;
  area.innerHTML = `<article><div class="linha"><h2>Terminal de investigação</h2><small>ARQUIVO / 01</small></div>
 <div id="pc"><div id="folders"></div><div id="inspector">Selecione um arquivo ou dispositivo.</div></div></article>
 ${
   gm()
     ? `<article><h2>Preparar pistas</h2><form id="newClue"><div class="campos"><label>Tipo<select name="kind">${options(kinds)}</select></label><label>Pasta ou remetente<input name="folder" maxlength="50" value="Evidências"></label><label>Nome ou assunto<input required name="name" maxlength="80"></label></div>
 <label>Pista inicial<input name="hint" maxlength="300"></label><label>Senha fictícia ou sequência ☾✦◆♜☀♠<input name="answer" maxlength="90" autocomplete="off"></label>
 <label>Conteúdo ao abrir<textarea name="text" required maxlength="5000"></textarea></label><div class="campos"><label>Foto ou documento${readFile}</label><label>Camada superior${readFile}</label></div>
 <button class="btn">Criar pista privada</button></form><div id="caseList"></div></article>
 <article><h2>Sanidade individual</h2><div class="botoes"><select id="receiver">${options({ local: "Testar em mim", ...Object.fromEntries(players().map((x) => [x.id, x.name])) })}</select><select id="intensity"><option value="1">Inquietação</option><option value="2">Sussurros</option><option value="3">Vulto e distorção</option></select><button class="btn" id="sendVision">Enviar visão</button></div><small>Somente para quem ativar Permitir visões.</small></article>`
     : ""
 }`;
  for (const name of new Set(rows.map((r) => (r.kind === "mail" ? "Caixa de entrada" : r.folder)))) {
    const folder = document.createElement("details");
    folder.open = true;
    folder.innerHTML = "<summary>" + e(name || "Arquivos") + "</summary>";
    for (const r of rows.filter((r) => (r.kind === "mail" ? "Caixa de entrada" : r.folder) === name)) {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = (r.kind === "mail" ? r.folder + " · " : "") + r.name;
      b.onclick = () => inspect(r);
      folder.append(b);
    }
    $("#folders").append(folder);
  }
  if (!rows.length) {
    $("#folders").innerHTML =
      "<small>ESTAÇÃO 01</small><span>▱  Arquivos</span><span>✉  Caixa de entrada</span><span>▣  Dispositivos</span>";
    $("#inspector").innerHTML = gm()
      ? '<small>ACESSO DO MESTRE</small><h3>Nenhuma pista criada</h3><p>Adicione um arquivo, uma mensagem ou um enigma. Você escolhe quando revelar cada pista.</p><button class="mini">Preparar pista</button>'
      : "<small>SESSÃO ABERTA</small><h3>Aguardando pistas do mestre</h3>";
    if (gm()) $("#inspector button").onclick = () => f.elements.kind.focus();
  }
  if (!gm()) return;
  $("#sendVision").onclick = () => {
    const target = $("#receiver").value,
      v = +$("#intensity").value;
    if (target === "local") visions(v);
    else direct(target, "vision", v);
  };
  const f = $("#newClue");
  f.elements.kind.onchange = () => {
    const type = f.elements.kind.value;
    f.elements.answer.disabled = hidden.includes(type) || ["puzzle", "circuit"].includes(type);
    f.elements.answer.required = ["symbols", "safe", "lock"].includes(type);
    f.elements.answer.pattern = type === "symbols" ? "[☾✦◆♜☀♠]+" : type === "safe" ? "[0-9]+" : ".*";
  };
  form("#newClue", async (v) => {
    try {
      v.id = uid();
      v.answer = { puzzle: "123456780", circuit: "111111111" }[v.kind] ?? v.answer ?? "";
      const files = f.querySelectorAll("input[type=file]");
      for (const [i, k] of ["src", "layer"].entries())
        if (files[i].files[0]) v[k] = (await bitmap(files[i].files[0], 920)).toDataURL("image/webp", 0.82);
      await put(key, [...list, v]);
      list.push(v);
      investigation();
    } catch (err) {
      notice(err.message);
    }
  });
  for (const x of list) {
    const row = document.createElement("div");
    row.className = "item linha";
    row.innerHTML =
      "<strong>" +
      e(x.name) +
      '</strong><button class="mini">' +
      (published.has(x.id) ? "Ocultar" : "Revelar na sala") +
      '</button><button class="mini">Excluir</button>';
    row.children[1].onclick = () => {
      if (published.has(x.id)) published.delete(x.id);
      else {
        if (!roomOpen()) return notice("Abra uma sala primeiro.");
        published.add(x.id);
        if (JSON.stringify(publicCopy()).length > 2150000) {
          published.delete(x.id);
          return notice("Oculte outras fotos antes de revelar esta pista.");
        }
      }
      publish();
      investigation();
    };
    row.lastChild.onclick = async () => {
      if (confirm("Excluir esta pista?")) {
        await cofre.keep(key, list, "Lixeira");
        published.delete(x.id);
        list.splice(list.indexOf(x), 1);
        await put(key, list);
        publish();
        investigation();
      }
    };
    $("#caseList").append(row);
  }
}
export { visions };
