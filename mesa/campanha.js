import {
  $,
  area,
  data,
  suffix,
  form,
  uid,
  escape as e,
  options,
  notice,
  bitmap,
  sheets,
  systems,
  readFile,
} from "./base.js?v=17";
import { view, gm, spectator, roomOpen, request, sync } from "./sala.js?v=17";
import { groups, sections, campaignRows, line } from "./registros.js";
const records = (data.registros ??= []);
const campaigns = () => HubPGDados.lerLocal().lista;
const cid = new URLSearchParams(location.search).get("campanha");
export const linked = campaigns().find((c) => c.id === cid);
const fields = {
  atlas: ["Origem ou função", "Afiliação", "Descrição"],
  tempo: ["Local", "Participantes", "O que aconteceu"],
  vinculos: ["Vínculo", "Com quem", "Contexto"],
  memoria: ["Causa da morte", "Últimas palavras", "Homenagem"],
  inventario: ["Detalhes", "Quem carrega", "Descrição"],
  missoes: ["Recompensa", "Responsável", "Objetivo"],
};
let tab = "atlas",
  editing,
  filter = "";
const rows = () => (gm() ? [...campaignRows(linked), ...records] : view().registros || []);
function tree(list) {
  const people = [...new Set(list.flatMap((x) => [x.name, x.who]))];
  if (!people.length) return "";
  const h = Math.max(346, people.length * 84),
    r = people.length <= 2 ? 200 : 225;
  const pts = people.map((name, i) => {
    const a = (i * 2 * Math.PI) / people.length;
    return { x: 342 + r * Math.cos(a), y: h / 2 + (h / 2 - 48) * Math.sin(a), name };
  });
  return (
    '<div class="scroll"><svg class="rede" viewBox="0 0 684 ' +
    h +
    '" aria-label="Árvore de relacionamentos">' +
    list
      .map((x, i) => {
        const a = pts[people.indexOf(x.name)],
          b = pts[people.indexOf(x.who)],
          k = ((i % 3) - 1) * 16;
        return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="currentColor" opacity=".65" stroke-width="2"/><text x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 + k}" stroke="var(--campo)" stroke-width="7" paint-order="stroke">${e(x.extra.slice(0, 20))}</text>`;
      })
      .join("") +
    pts
      .map(
        (p) =>
          `<g transform="translate(${p.x},${p.y})"><rect x="-88" y="-21" width="176" height="42" rx="18" fill="var(--painel)" stroke="currentColor"/><text y="5">${e(p.name.slice(0, 20))}</text></g>`,
      )
      .join("") +
    "</svg></div>"
  );
}
import { summary } from "./painel.js";
export function archive() {
  const master = gm(),
    [extra, who, body] = fields[tab],
    types = groups[tab],
    old = master && records.find((r) => r.id === editing);
  const label = { memoria: "Personagem", vinculos: "Personagem", inventario: "Objeto" }[tab] || "Nome";
  const names = [
    ...rows()
      .filter((x) => x.kind === "Personagem")
      .map((x) => x.name),
    ...sheets()
      .map((x) => x.ident?.nome)
      .filter(Boolean),
  ];
  area.innerHTML = `<article class="arte"><h2>${e(view().title)}</h2><div class="botoes" id="sections">${gm() ? '<a class="mini" href="#diario">Diário privado e cartas</a>' : ""}${Object.entries(
    sections,
  )
    .map(
      ([id, title]) =>
        '<button class="mini" data-section="' +
        id +
        '" aria-pressed="' +
        (id === tab) +
        '">' +
        title +
        "</button>",
    )
    .join("")}</div></article>
 <article><div class="linha"><h2>${sections[tab]}</h2><input id="searchRecords" type="search" placeholder="Buscar nesta seção" aria-label="Buscar nesta seção" value="${e(filter)}"></div>
 ${
   master
     ? `<details id="recordEditor" ${old ? "open" : ""}><summary>${old ? "Editar" : "Adicionar"} registro</summary><form id="recordForm"><div class="campos">
 <label>Tipo<select name="kind">${options(Object.fromEntries(types.map((x) => [x, x])), old?.kind)}</select></label>
 <label>${label}<input name="name" maxlength="80" required ${["vinculos", "memoria"].includes(tab) ? 'list="people"' : ""}></label>
 <label>${extra}<input name="extra" maxlength="140" ${tab === "vinculos" ? "required" : ""}></label>
 <label>${who}<input name="who" list="people" maxlength="180" ${tab === "vinculos" ? "required" : ""}></label>
 ${tab === "inventario" ? '<label>Quantidade<input name="qty" type="number" min="0" max="9999" required value="1"></label>' : ""}
 ${["memoria", "tempo", "missoes"].includes(tab) ? '<label>Data<input name="when" type="date"></label>' : ""}
 ${tab === "missoes" ? '<label>Estado<select name="state"><option>Em aberto</option><option>Em curso</option><option>Concluída</option><option>Falhou</option></select></label>' : ""}
 </div><datalist id="people">${names.map((n) => '<option value="' + e(n) + '"></option>').join("")}</datalist>
 <label>${body}<textarea name="body" maxlength="2000"></textarea></label>
 <small id="scopeRecord"></small>
 <div class="botoes"><button class="btn">Salvar registro</button><button type="button" class="mini" id="cancelRecord">Cancelar</button></div></form></details>`
     : ""
 }
 <div id="records"></div></article>`;
  for (const b of area.querySelectorAll("[data-section]"))
    b.onclick = () => {
      tab = b.dataset.section;
      editing = null;
      filter = "";
      archive();
    };
  if (master) {
    const f = $("#recordForm"),
      fields = f.elements;
    if (old) for (const [k, v] of Object.entries(old)) if (fields.namedItem(k)) fields.namedItem(k).value = v;
    const hint = () =>
      ($("#scopeRecord").textContent =
        fields.kind.value === "Secreta"
          ? "Só o mestre verá esta missão."
          : "Visível na sala e na próxima cópia compartilhada.");
    fields.kind.onchange = hint;
    hint();
    $("#cancelRecord").onclick = () => {
      editing = null;
      archive();
    };
    form("#recordForm", (v) => {
      v.name = v.name.trim();
      if (!v.name) return;
      if (tab === "vinculos" && (!v.who.trim() || v.who.trim() === v.name))
        return notice("Escolha dois personagens diferentes.");
      if (v.qty != null) v.qty = +v.qty;
      if (old) Object.assign(old, v);
      else records.push({ ...v, id: uid() });
      editing = null;
      filter = "";
      sync();
      archive();
    });
  }
  $("#searchRecords").oninput = (ev) => {
    filter = ev.target.value;
    paintRecords();
  };
  paintRecords();
  summary();
}
export function paintRecords() {
  const box = $("#records");
  if (!box) return;
  const list = rows().filter(
    (r) =>
      groups[tab].includes(r.kind) &&
      [line(r), r.kind, r.body].join(" ").toLowerCase().includes(filter.toLowerCase()),
  );
  if (tab === "tempo") list.sort((a, b) => (a.when || "").localeCompare(b.when || ""));
  box.className = tab;
  box.innerHTML =
    (tab === "vinculos" ? tree(list) : "") +
    (list.length ? "" : '<p class="vazio">Nenhum registro nesta seção.</p>');
  for (const r of list) {
    const card = document.createElement("div");
    card.className = "registro";
    card.innerHTML = `<small>${e([r.kind, r.when, r.kind === "Secreta" ? "Só mestre" : ""].filter(Boolean).join(" · "))}</small><h3>${e(line(r))}</h3><p>${e(r.body || "")}</p><div class="botoes"></div>`;
    const buttons = card.lastChild;
    function btn(title, cb) {
      const b = document.createElement("button");
      b.textContent = title;
      b.className = "mini";
      b.onclick = cb;
      buttons.append(b);
    }
    if (r.kind === "Item" && !spectator() && (gm() || roomOpen()))
      for (const delta of [-1, 1])
        btn(delta > 0 ? "+1" : "−1", () =>
          gm() ? inventory({ id: r.id, delta }) : request("inventory", { id: r.id, delta }),
        );
    if (gm() && r.id) {
      btn("Editar", () => {
        editing = r.id;
        archive();
        $("#recordEditor").scrollIntoView();
      });
      btn("Excluir", async () => {
        if (confirm("Remover " + r.name + "?")) {
          await cofre.keep("sessao" + suffix, data, "Lixeira");
          if (!records.includes(r)) return;
          records.splice(records.indexOf(r), 1);
          editing = null;
          sync();
          archive();
        }
      });
    }
    box.append(card);
  }
}
function inventory(v) {
  const item = records.find((x) => x.kind === "Item" && x.id === v?.id);
  if (!item || ![1, -1].includes(v.delta)) return;
  item.qty = Math.min(9999, Math.max(0, item.qty + v.delta));
  sync();
  paintRecords();
}
window.addEventListener("mesa-inventory", (ev) => {
  if (gm()) inventory(ev.detail);
});
export function profile() {
  const chars = sheets(),
    past = campaigns().filter((c) => chars.some((f) => f.campanha === c.id) || c.visitada);
  const played = JSON.parse(localStorage.getItem("hubpg-historico") || "[]");
  const history = [...new Set([...played, ...past.map((c) => c.titulo)])];
  const badges = [
    ["Primeira ficha", chars.length > 0],
    ["Companhia", history.length > 0],
    ["Viajante", new Set(chars.map((f) => f.sistema)).size > 1],
    ["Veterano", history.length >= 3],
  ];
  const banner = localStorage.getItem("hubpg-banner") || "";
  const bio = localStorage.getItem("hubpg-bio") || "",
    title = localStorage.getItem("hubpg-titulo") || "",
    badge = localStorage.getItem("hubpg-insignia") || "✦";
  const src = localStorage.getItem("hubpg-avatar") || "";
  area.innerHTML = `<article class="arte" id="profileCard"><img alt="Banner do perfil" id="profileCover" ${banner ? 'src="' + e(banner) + '"' : "hidden"}><div class="linha"><img id="avatar" alt="Avatar" src="${e(src || "assets/d20.svg")}"><h2>${e(localStorage.getItem("hubpg-apelido") || "Perfil de jogador")}</h2></div>
 <strong>${e(badge + " " + title)}</strong><p>${e(bio)}</p>
 <form id="profile"><div class="campos"><label>Banner${readFile.replace("type=", 'id="coverFile" type=')}</label><button type="button" class="mini" id="removeCover">Remover banner</button>
 <label>Título<input name="title" maxlength="48" value="${e(title)}" placeholder="Guardião da noite"></label><label>Insígnia<select name="badge">${options({ "✦": "✦ Estrela", "♜": "♜ Torre", "☾": "☾ Lua", "⚔": "⚔ Espadas", "♛": "♛ Coroa" }, badge)}</select></label></div>
 <label>Biografia<textarea maxlength="500" name="bio">${e(bio)}</textarea></label><label>Apelido<input name="nick" required maxlength="32"></label><label>Avatar${readFile}</label><button class="btn">Salvar perfil</button><button class="mini" type="button" id="resetAvatar">Remover avatar</button></form><a class="mini" href="#conta">Conta e sincronização</a></article>
 <article><h2>Conquistas</h2><div class="botoes">${badges.map(([title, on]) => '<span class="badge ' + (on ? "earned" : "") + '">' + (on ? "✦ " : "◇ ") + title + "</span>").join("")}</div></article>
 <div class="dupla"><article><h2>Personagens</h2>${chars.map((f) => '<a class="mini" href="personagem.html?' + e(new URLSearchParams({ sistema: f.sistema, ficha: f.id, campanha: f.campanha || "" })) + '">' + e(f.ident?.nome || "Sem nome") + " · " + e(systems[f.sistema]?.nome || f.sistema) + "</a>").join("") || "<p>Nenhuma ficha salva.</p>"}</article>
 <article><h2>Histórico de campanhas</h2>${history.map((x) => '<p class="item">' + e(x) + "</p>").join("") || "<p>Entre em uma sala ou abra uma mesa vinculada.</p>"}</article></div>`;
  const f = $("#profile");
  f.elements.nick.value = localStorage.getItem("hubpg-apelido") || "";
  let cover = banner;
  const img = $("#profileCover");
  $("#removeCover").onclick = () => {
    cover = "";
    img.hidden = true;
    $("#coverFile").value = "";
  };
  $("#coverFile").onchange = async (ev) => {
    if (!ev.target.files.length) return;
    submit.disabled = true;
    try {
      cover = (await bitmap(ev.target.files[0], 1100)).toDataURL("image/webp", 0.8);
      img.src = cover;
      img.hidden = false;
    } catch {
      notice("Imagem inválida.");
    } finally {
      submit.disabled = false;
    }
  };
  let portrait = src;
  const submit = f.querySelector(".btn");
  f.querySelector("input[type=file]:not(#coverFile)").onchange = async (ev) => {
    if (!ev.target.files.length) return;
    submit.disabled = true;
    $("#resetAvatar").disabled = true;
    try {
      const im = await bitmap(ev.target.files[0], 300);
      portrait = im.toDataURL("image/webp", 0.86);
      f.closest("article").querySelector("#avatar").src = portrait;
    } catch {
      notice("Imagem inválida.");
    } finally {
      submit.disabled = false;
      f.querySelector("#resetAvatar").disabled = false;
    }
  };
  $("#resetAvatar").onclick = () => {
    portrait = "";
    $("#avatar").src = "assets/d20.svg";
    f.querySelector("input[type=file]:not(#coverFile)").value = "";
  };
  form("#profile", (v) => {
    if (!v.nick.trim() || submit.disabled) return;
    try {
      localStorage.setItem("hubpg-apelido", v.nick.trim());
      localStorage.setItem("hubpg-avatar", portrait);
      for (const [k, value] of Object.entries({
        titulo: v.title,
        bio: v.bio,
        insignia: v.badge,
        banner: cover,
      }))
        localStorage.setItem("hubpg-" + k, value);
    } catch {
      return notice("Espaço insuficiente para salvar o perfil.");
    }
    window.dispatchEvent(new Event("hub-avatar"));
    profile();
    notice("Perfil salvo.");
  });
}
