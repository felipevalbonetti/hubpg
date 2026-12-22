import { documents } from "./documentos.js?v=mesa12";
import { $, area, notice, escape as e, systems } from "./base.js";
import { account } from "./conta.js?v=mesa12";
import { room, paintRoom, view, gm, spectator } from "./sala.js?v=acervo9";
import { combat, paintCombat } from "./combate.js?v=acervo9";
import { library, clearBook } from "./livros.js?v=mesa12";
import { tokens, stopAnimation } from "./tokens.js";
import { mapPage, updateOwners } from "./mapa.js?v=acervo9";
import { audioPage, stopAudio } from "./som.js?v=mesa12";
import { journal, clues, builder } from "./oficina.js?v=acervo9";
const routes = {
  sala: ["Sala de jogo", room, "M4 21V4h16v17M8 21V8h8v13M12 15h1"],
  combate: ["Combate", combat, "M3 3l4 1 13 14-2 2L4 7zM21 3l-4 1-4 4m-4 5-6 6 2 2 6-6M5 15l4 4m6 0 4-4"],
  mapa: ["Mapa", mapPage, "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17"],
  som: ["Som e voz", audioPage, "M3 10v4m4-8v12M12 2v20m5-16v12m4-8v4"],
  livros: ["Biblioteca", library, "M4 3h12v18H4zM7 3v18M18 3l4 17"],
  diario: ["Diário e cartas", journal, "M4 3h16v18H4zM8 8h8m-8 4h5m-5 4h7"],
  mural: ["Mural de pistas", clues, "M3 3h7v7H3zM14 14h7v7h-7zM6 10v7h8M17 14V6h-7"],
  documentos: ["Criar documento", documents, "M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h5"],
  tokens: ["Oficina de tokens", tokens, "M12 2a10 10 0 1 0 .01 0 M12 6l6 6-6 6-6-6z"],
  sistemas: ["Criar sistema", builder, "M3 3h7v7H3zM3 14h7v7H3zM14 3h7v7h-7zM14 17h7m-3.5-3.5v7"],
  conta: ["Conta e nuvem", account, "M12 3a4 4 0 1 0 .01 0M4 21v-2a8 6 0 0 1 16 0v2z"],
};
const nav = $("#trilhas");
nav.innerHTML = Object.entries(routes)
  .map(
    ([k, [title, , path]], i) =>
      ([0, 4, 7, 10].includes(i)
        ? "<small>" + { 0: "Sessão", 4: "Campanha", 7: "Criação", 10: "Perfil" }[i] + "</small>"
        : "") +
      '<a href="#' +
      k +
      '"><svg viewBox="0 0 24 24" class="ico" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      path +
      '"/></svg>' +
      title +
      "</a>",
  )
  .join("");
function heading() {
  const session = view();
  $("#grupo").textContent = session.title + "   /   " + (systems[session.system]?.nome || "Sistema da mesa");
}
const campanha=new URLSearchParams(location.search).get("campanha");
if(campanha){
  const editar=document.createElement("a");
  editar.textContent="Editar campanha";
  editar.className="mini";
  editar.href="admin.html?"+new URLSearchParams({editar:campanha});
  editar.target="_blank";
  editar.rel="noopener";
  $("#cabeca .botoes").prepend(editar);
}
let current;
async function show() {
  const k = Object.hasOwn(routes, location.hash.slice(1)) ? location.hash.slice(1) : "sala";
  if (current === "som") stopAudio();
  stopAnimation();
  clearBook();
  current = k;
  for (const a of nav.querySelectorAll("a")) a.classList.toggle("ativo", a.hash === "#" + k);
  heading();
  $("#titulo").textContent = routes[k][0];
  area.replaceChildren();
  try {
    await routes[k][1]();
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
  updateOwners();
});
window.addEventListener("hashchange", () => {
  show();
  window.scrollTo(0, 0);
});
show();
