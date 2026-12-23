import { $, area, notice, sheets, options, escape as e, data, save, uid } from "./base.js?v=17";
import { gm, view, sync } from "./sala.js?v=17";
let z = 40;
export function windowBox(title, body) {
  const el = document.createElement("section");
  el.className = "flutuante";
  el.style.zIndex = ++z;
  el.innerHTML =
    "<header><strong>" +
    e(title) +
    '</strong><button class="mini" aria-label="Fechar janela">×</button></header><div>' +
    body +
    "</div>";
  document.body.append(el);
  el.querySelector("button").onclick = () => el.remove();
  el.onpointerdown = () => (el.style.zIndex = ++z);
  const h = el.firstChild;
  h.onpointerdown = (ev) => {
    if (ev.target.closest("button")) return;
    h.setPointerCapture(ev.pointerId);
    const x = ev.clientX - el.offsetLeft,
      y = ev.clientY - el.offsetTop;
    h.onpointermove = (m) => {
      el.style.left = Math.max(0, Math.min(innerWidth - el.offsetWidth, m.clientX - x)) + "px";
      el.style.top = Math.max(0, Math.min(innerHeight - 56, m.clientY - y)) + "px";
    };
    h.onlostpointercapture = () => (h.onpointermove = null);
  };
  return el;
}
export function setup() {
  $("#cabeca").insertAdjacentHTML(
    "afterend",
    '<div id="dock" class="botoes"><button class="mini" id="focusMode">Modo foco</button><button class="mini" id="floating">Abrir janela</button><button class="mini" id="uiAudio"></button><button class="mini" id="sensory"></button><button class="mini" id="eco"></button><a href="#conta" class="mini" id="cloudIndicator" hidden></a></div>',
  );
  const toggle = (id, k, on, off) => {
    const btn = $(id),
      key = "hubpg-" + k;
    function paint() {
      const yes = localStorage.getItem(key) === "1";
      btn.textContent = yes ? on : off;
      btn.setAttribute("aria-pressed", yes);
      if (k === "leve") document.body.classList.toggle("leve", yes);
    }
    btn.onclick = () => {
      localStorage.setItem(key, localStorage.getItem(key) === "1" ? "0" : "1");
      paint();
      if (k === "mudo") hubInterface("switch_001");
    };
    paint();
  };
  toggle("#uiAudio", "mudo", "Interface sem som", "Som da interface");
  toggle("#sensory", "visoes", "Visões permitidas", "Permitir visões");
  toggle("#eco", "leve", "Modo leve ativo", "Modo leve");
  $("#focusMode").onclick = () =>
    ($("#focusMode").textContent = document.body.classList.toggle("focado") ? "Sair do foco" : "Modo foco");
  addEventListener("keydown", (ev) => {
    if (
      ev.key === "Escape" &&
      document.body.classList.contains("focado") &&
      !document.querySelector("dialog[open]")
    )
      $("#focusMode").click();
  });
  $("#floating").onclick = () => {
    const box = windowBox(
      "Consulta",
      '<select aria-label="Abrir ferramenta">' +
        options({
          "": "Selecione",
          dice: "Dados",
          notes: "Bloco de notas",
          order: "Iniciativa",
          ...Object.fromEntries(sheets().map((s) => ["f-" + s.id, s.ident.nome || "Ficha"])),
        }) +
        '</select><div class="janela-corpo"></div>',
    );
    const sel = box.querySelector("select"),
      body = box.querySelector(".janela-corpo");
    sel.onchange = () => {
      const f = sheets().find((x) => "f-" + x.id === sel.value);
      body.replaceChildren();
      if (f) {
        const frame = document.createElement("iframe");
        frame.title = "Ficha de personagem";
        frame.src =
          "personagem.html?" +
          new URLSearchParams({ sistema: f.sistema, ficha: f.id, campanha: f.campanha || "" });
        frame.onload = () => {
          const doc = frame.contentDocument;
          if (!doc) return;
          doc.querySelector(".portal")?.remove();
          doc.querySelector(".moldura")?.style.setProperty("width", "94%");
        };
        body.append(frame);
      } else if (sel.value === "notes") {
        const t = document.createElement("textarea");
        t.rows = 12;
        t.placeholder = "Notas privadas";
        t.value = localStorage.getItem("hubpg-rascunho") || "";
        t.oninput = () => localStorage.setItem("hubpg-rascunho", t.value);
        body.append(t);
      } else if (sel.value === "dice") $("#dados").showModal();
      else if (sel.value === "order") {
        const paint = () => {
          body.innerHTML =
            view()
              .actors.map(
                (a) => '<p class="item">' + e(a.name) + " · " + e(a.hp) + " PV · " + e(a.ini) + "</p>",
              )
              .join("") || "Nenhum combatente";
        };
        paint();
        const timer = setInterval(
          () => (box.isConnected && sel.value === "order" ? paint() : clearInterval(timer)),
          1500,
        );
      }
    };
  };
}
export function meter() {
  data.stats ??= { damage: 0, deaths: 0, crits: 0, time: 0 };
  return data.stats;
}
export function summary() {
  const stats = gm() ? meter() : view().stats || {};
  const box = document.createElement("article");
  box.innerHTML =
    '<h2>Estatísticas da campanha</h2><div class="numeros"></div>' +
    (gm()
      ? '<div class="botoes"><button class="mini" id="clockSession"></button><button class="mini" id="critical">Registrar crítico</button></div>'
      : "");
  area.append(box);
  function paint() {
    const s = gm() ? stats : view().stats || {},
      elapsed = (s.time || 0) + (s.start ? Math.max(0, Date.now() - s.start) : 0);
    box.querySelector(".numeros").innerHTML = [
      ["Dano causado", s.damage],
      ["Quedas a 0 PV", s.down],
      ["Mortes", s.deaths],
      ["Críticos", s.crits],
      ["Tempo de jogo", Math.floor(elapsed / 3600000) + "h " + (Math.floor(elapsed / 60000) % 60) + "min"],
    ]
      .map(([k, v]) => "<div><small>" + k + "</small><strong>" + e(v || 0) + "</strong></div>")
      .join("");
    if ($("#clockSession")) $("#clockSession").textContent = s.start ? "Pausar sessão" : "Iniciar cronômetro";
  }
  if (gm()) {
    $("#clockSession").onclick = () => {
      if (stats.start) {
        stats.time += Date.now() - stats.start;
        stats.start = 0;
      } else stats.start = Date.now();
      sync();
      paint();
    };
    $("#critical").onclick = () => {
      stats.crits++;
      sync();
      paint();
    };
  }
  paint();
  const timer = setInterval(() => (box.isConnected ? paint() : clearInterval(timer)), 2000);
}
