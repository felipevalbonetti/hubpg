import { archive, profile, paintRecords } from "./campanha.js?v=17";
import { scenes } from "./cenas.js?v=17";
import { documents } from "./documentos.js?v=17";
import { $, area, notice, escape as e, systems } from "./base.js?v=17";
import { account } from "./nuvem.js?v=17";
import { setup } from "./painel.js";
import { world } from "./mundo.js";
import { investigation } from "./investigacao.js";
import { special } from "./sistemas-mesa.js";
import { room, paintRoom, view, gm, spectator, modeMaster, isBusy } from "./sala.js?v=17";
import { combat, paintCombat } from "./combate.js?v=17";
import { library, clearBook } from "./livros.js?v=17";
import { tokens, stopAnimation } from "./tokens.js?v=17";
import { mapPage, updateOwners } from "./mapa.js?v=17";
import { audioPage, stopAudio } from "./som.js?v=17";
import { journal, clues, builder } from "./oficina.js?v=17";
const routes = {
  mundo: ["Mundo e tempo", world, "M12 2a10 10 0 1 0 .01 0M2 12h20M12 2Q2 12 12 22Q22 12 12 2"],
  pistas: ["Investigar", investigation, "M10 3a7 7 0 1 0 .01 0M15 15l6 6"],
  regras: ["Sistema de RPG", special, "M12 2l10 6v9l-10 5L2 17V8ZM2 8l10 6 10-6M12 14v8"],
  sala: ["Sala de jogo", room, "M4 21V4h16v17M8 21V8h8v13M12 15h1"],
  combate: ["Combate", combat, "M3 3l4 1 13 14-2 2L4 7zM21 3l-4 1-4 4m-4 5-6 6 2 2 6-6M5 15l4 4m6 0 4-4"],
  mapa: ["Mapa", mapPage, "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"],
  som: ["Som e voz", audioPage, "M3 10v4m4-8v12M12 2v20m5-16v12m4-8v4"],
  livros: ["Biblioteca", library, "M4 3h12v18H4zM7 3v18M18 3l4 17"],
  campanha: ["Campanha", archive, "M4 3h16v18H4zM8 3v18M11 9h6M11 13h5"],
  cenas: ["Cenas e NPCs", scenes, "M3 5h18v14H3zM10 9l5 3-5 3z"],
  perfil: ["Meu perfil", profile, "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 7 0 0 1 16 0"],
  diario: ["Campanha · Diário privado", journal, "M4 3h16v18H4zM8 8h8m-8 4h5m-5 4h7"],
  mural: ["Mural de pistas", clues, "M3 3h7v7H3zM14 14h7v7h-7zM6 10v7h8M17 14V6h-7"],
  documentos: ["Criar documento", documents, "M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h5"],
  tokens: ["Oficina de tokens", tokens, "M12 2a10 10 0 1 0 .01 0 M12 6l6 6-6 6-6-6z"],
  sistemas: ["Criar sistema", builder, "M3 3h7v7H3zM3 14h7v7H3zM14 3h7v7h-7zM14 17h7m-3.5-3.5v7"],
  conta: ["Conta e nuvem", account, "M12 3a4 4 0 1 0 .01 0M4 21v-2a8 6 0 0 1 16 0v2z"],
};
const nav = $("#trilhas");
const groups = {
  Sessão: ["sala", "combate", "mapa", "som"],
  Aventura: ["campanha", "mundo", "regras", "cenas", "pistas", "mural"],
  Oficina: ["livros", "documentos", "tokens", "sistemas"],
  Pessoal: ["perfil", "conta"],
};
const masterOnly = ["sistemas", "cenas", "diario", "mural"];
const starred = new Set(JSON.parse(localStorage.getItem("hubpg-ferramentas") || "[]"));
let current;
const role = document.createElement("button");
role.id = "mode";
role.className = "mini";
role.onclick = () => modeMaster(!gm());
$("#cabeca .botoes").prepend(role);
function menu() {
  const folded =
    (localStorage.getItem("hubpg-recolhido") ?? (matchMedia("(max-width:660px)").matches ? "sim" : "nao")) ===
    "sim";
  $(".palco").classList.toggle("folded", folded);
  nav.innerHTML =
    '<button class="mini" id="fold" aria-label="' +
    (folded ? "Expandir menu" : "Recolher menu") +
    '" aria-expanded="' +
    !folded +
    '">☰ <span>Ferramentas</span></button>';
  $("#fold").onclick = () => {
    localStorage.setItem("hubpg-recolhido", folded ? "nao" : "sim");
    menu();
  };
  for (const [group, keys] of Object.entries({ Favoritos: [...starred], ...groups })) {
    const list = keys.filter(
      (k) =>
        Object.hasOwn(routes, k) &&
        (gm() || !masterOnly.includes(k)) &&
        (group === "Favoritos" || !starred.has(k)),
    );
    if (!list.length) continue;
    nav.insertAdjacentHTML("beforeend", "<small>" + group + "</small>");
    for (const k of list) {
      const [title, , path] = routes[k],
        star = starred.has(k);
      const row = document.createElement("div");
      row.className = "toolRow";
      row.innerHTML = `<a href="#${k}" title="${title}" aria-label="${title}" class="${current === k || (k === "campanha" && current === "diario") ? "ativo" : ""}"><svg viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="${path}"/></svg><span>${title}</span></a><button aria-pressed="${star}" aria-label="Favoritar ${title}">${star ? "★" : "☆"}</button>`;
      row.lastChild.onclick = () => {
        if (star) starred.delete(k);
        else starred.add(k);
        localStorage.setItem("hubpg-ferramentas", JSON.stringify([...starred]));
        menu();
      };
      nav.append(row);
    }
  }
}
function help() {
  for (const p of area.querySelectorAll("article>p:not([id]):not(.item),#offline article >p")) {
    if (p.textContent.length < 85 || p.closest(".registro") || p.querySelector("input,button")) continue;
    const details = document.createElement("details");
    details.className = "help";
    details.innerHTML = "<summary>Ajuda</summary>";
    p.replaceWith(details);
    details.append(p);
  }
}
function heading() {
  const session = view();
  role.textContent =
    (gm() ? "Mestre" : spectator() ? "Espectador" : "Jogador") + (isBusy() ? "" : " · trocar");
  role.disabled = isBusy();
  role.title = "Trocar modo local";
  if ($("#editCampaign")) $("#editCampaign").hidden = !gm();
  $("#blind").parentElement.hidden = spectator();
  $("#grupo").textContent = session.title + "   /   " + (systems[session.system]?.nome || "Sistema da mesa");
}
const campanha = new URLSearchParams(location.search).get("campanha");
if (campanha) {
  const editar = document.createElement("a");
  editar.id = "editCampaign";
  editar.textContent = "Editar campanha";
  editar.className = "mini";
  editar.href = "admin.html?" + new URLSearchParams({ editar: campanha });
  editar.target = "_blank";
  editar.rel = "noopener";
  $("#cabeca .botoes").prepend(editar);
}
async function show() {
  let k = Object.hasOwn(routes, location.hash.slice(1)) ? location.hash.slice(1) : "sala";
  if (!gm() && masterOnly.includes(k)) k = "sala";
  if (current === "som") stopAudio();
  stopAnimation();
  clearBook();
  current = k;
  menu();
  heading();
  $("#titulo").textContent = routes[k][0];
  area.replaceChildren();
  try {
    await routes[k][1]();
    if (k === "diario" && gm())
      area.insertAdjacentHTML(
        "afterbegin",
        '<div class="botoes switchJournal"><a class="mini" href="#campanha">Campanha do grupo</a><a class="mini" href="#diario">Diário privado e cartas</a></div>',
      );
    if (k === current && ["sala", "combate", "som", "tokens", "conta", "mapa", "mural", "diario"].includes(k))
      help();
  } catch (err) {
    console.error(err);
    notice("Não foi possível abrir esta ferramenta. Confira o armazenamento do navegador.");
  }
}
let master = gm(),
  watch = spectator();
window.addEventListener("mesa-refresh", () => {
  if (master !== gm() || watch !== spectator()) {
    master = gm();
    watch = spectator();
    show();
    return;
  }
  heading();
  paintCombat();
  paintRoom();
  paintRecords();
  updateOwners();
});
setup();
window.addEventListener("hashchange", () => {
  show();
  window.scrollTo(0, 0);
});
show();
