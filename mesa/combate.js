import {
  $,
  area,
  notice,
  sheets,
  sheetOptions,
  escape as e,
  uid,
  systems,
  data,
  form,
  save,
} from "./base.js?v=17";
import { view, gm, spectator, sync, record, request, roomOpen } from "./sala.js?v=17";
import { meter } from "./painel.js";
let secret = false;
const choice = document.createElement("label");
choice.className = "botoes secretChoice";
choice.innerHTML = '<input id="blind" type="checkbox"> Rolagem secreta · só o mestre vê';
$("#dados .animacao").after(choice);
function privateDice(v) {
  secret = v;
  $("#blind").checked = v;
  if ($("#secret")) $("#secret").checked = v;
}
$("#blind").onchange = (ev) => privateDice(ev.target.checked);
window.addEventListener("hubpg-pedido", (ev) => {
  if (!secret || gm()) return;
  ev.preventDefault();
  if (roomOpen() && !spectator()) {
    request("blind", ev.detail);
    ev.detail.message = "Rolagem enviada ao mestre.";
  } else ev.detail.message = "Entre como jogador para pedir uma rolagem secreta.";
});
const rules = {
  cyberpunk: [10, "REF + 1d10"],
  shadowdark: [20, "DES + 1d20"],
  ordem: [20, "AGI em d20, maior resultado + treino"],
  dnd5e: [20, "DES + 1d20"],
  conduta: [20, "Valor da mesa"],
  jojo: [20, "Valor da mesa"],
  livre: [20, "Personalizada"],
};
const dice = (n) => Math.floor(Math.random() * n) + 1;
export function combat() {
  const s = view(),
    [die, rule] = rules[s.system] || rules.livre;
  area.innerHTML = `<article><div class="linha"><h2>Iniciativa · ${e(systems[s.system]?.nome)}</h2><b id="round"></b></div>
 ${
   gm()
     ? `<div class="botoes"><select id="pick" aria-label="Preencher com personagem">${sheetOptions()}</select><small>Use uma ficha local ou adicione um NPC.</small></div>
 <form id="actor"><div class="campos"><label>Nome<input required name="name" maxlength="46"></label><label>Vida<input type="number" min="0" name="hp" required value="10"></label><label>Bônus<input type="number" name="mod" value="0"></label>
 <label>Dado<input type="number" name="die" min="2" max="100" value="${die}" required></label><label>Quantidade · maior<input type="number" name="num" value="1" min="1" max="20" required></label><label>Iniciativa final<input type="number" name="ini" placeholder="Automática"></label></div>
 <div class="linha"><small>${rule} · Confira os valores da mesa.</small><button class="btn">Adicionar ao combate</button></div></form>`
     : ""
 }
 <div id="actors"></div><div class="botoes" id="turns" ${gm() ? "" : "hidden"}><button class="btn" id="next">Próximo turno</button><button class="mini" id="reset">Encerrar combate</button></div></article>
 <section class="dupla"><article><h3>Relógio de tensão</h3><progress max="8" id="tension"></progress><div class="botoes"><strong id="tens"></strong>${gm() ? '<button class="mini" id="down">−1</button><button class="mini" id="up">+1</button>' : ""}</div></article>
 <article><h3>Tocha de Shadowdark</h3><h2 id="torch"></h2>${gm() ? '<div class="botoes"><button id="start" class="mini">Acender · 1h</button><button id="end" class="mini">Apagar</button></div>' : ""}</article></section>
 <article><div class="linha"><h2>Histórico de dados</h2>${spectator() ? "" : '<button class="btn" id="roll">Rolar na mesa</button>'}</div>
 ${spectator() ? "" : `<label class="botoes"><input type="checkbox" id="secret" ${secret ? "checked" : ""}> Enviar rolagens só ao mestre</label>`}
 <div id="log"></div></article>`;
  if (!spectator()) {
    $("#secret").onchange = (ev) => privateDice(ev.target.checked);
    $("#roll").onclick = () => $(".rolar").click();
  }
  paintCombat();
  if (!gm()) return;
  const f = $("#actor");
  $("#pick").onchange = (ev) => {
    const x = sheets().find((x) => x.id === ev.target.value);
    if (!x) return;
    f.elements.name.value = x.ident.nome || "";
    f.elements.hp.value = x.atuais.pv ?? x.maximos.pv ?? 10;
    f.elements.mod.value = Number(x.ident.iniciativa || x.numeros.iniciativa) || 0;
  };
  form("#actor", (v, form) => {
    const ini =
      v.ini !== "" ? +v.ini : Math.max(...Array.from({ length: +v.num }, () => dice(+v.die))) + Number(v.mod);
    const a = { id: uid(), name: v.name, ini, hp: +v.hp, max: +v.hp, cond: "" };
    data.actors.push(a);
    data.actors.sort((a, b) => b.ini - a.ini);
    if (!data.running) data.focus = data.actors[0].id;
    record(a.name + " · iniciativa " + ini);
    form.reset();
    $("#pick").value = "";
  });
  $("#next").onclick = () => {
    const i = data.actors.findIndex((a) => a.id === data.focus);
    if (i < 0) return;
    data.running = true;
    if (i === data.actors.length - 1) data.round++;
    data.focus = data.actors[(i + 1) % data.actors.length].id;
    sync();
  };
  $("#reset").onclick = () => {
    if (confirm("Limpar a ordem de iniciativa e voltar à rodada 1?")) {
      Object.assign(data, { actors: [], round: 1, focus: "", running: false });
      sync();
    }
  };
  $("#up").onclick = () => {
    data.tension = Math.min(data.tension + 1, 8);
    sync();
  };
  $("#down").onclick = () => {
    data.tension = Math.max(data.tension - 1, 0);
    sync();
  };
  $("#start").onclick = () => {
    data.torch = Date.now() + 3600000;
    sync();
  };
  $("#end").onclick = () => {
    data.torch = 0;
    sync();
  };
}
function tick() {
  if (!$("#torch")) return;
  const s = Math.max(0, Math.ceil((view().torch - Date.now()) / 1000));
  $("#torch").textContent = s ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : "Apagada";
}
setInterval(tick, 1000);
export function paintCombat() {
  if (!$("#actors")) return;
  const s = view();
  $("#round").textContent = "Rodada " + s.round;
  $("#tens").textContent = s.tension + " / 8";
  $("#tension").value = s.tension;
  tick();
  $("#next").disabled = !s.actors.length;
  const box = $("#actors");
  box.innerHTML = s.actors.length ? "" : "<p>Nenhum combatente nesta rodada.</p>";
  for (const a of s.actors) {
    const row = document.createElement("div");
    row.className = "item linha " + (a.id === s.focus ? "atual" : "");
    row.innerHTML = `<b>${a.id === s.focus ? "▶ " : ""}${e(a.ini)} · ${e(a.name)}</b><span>${e(a.hp)} / ${e(a.max)} PV</span><span>${e(a.cond)}</span>`;
    if (gm()) {
      function btn(name, act) {
        const b = document.createElement("button");
        b.className = "mini";
        b.textContent = name;
        b.onclick = () => {
          act();
          sync();
        };
        row.append(b);
      }
      btn("Dano / cura", () => {
        const amount = Number(prompt("Use um número negativo para dano ou positivo para cura.", "-1"));
        if (Number.isFinite(amount)) {
          const before = a.hp;
          a.hp = Math.max(0, Math.min(a.max, a.hp + amount));
          const stats = meter();
          stats.damage += Math.max(0, before - a.hp);
          if (before > 0 && a.hp === 0) stats.down = (stats.down || 0) + 1;
        }
      });
      btn(a.dead ? "Reviver" : "Registrar morte", () => {
        a.dead = !a.dead;
        if (a.dead) {
          meter().deaths++;
          a.hp = 0;
          a.cond = "Morto";
        } else {
          a.hp = 1;
          a.cond = "";
        }
      });
      btn("Condição", () => (a.cond = (prompt("Condições", a.cond) ?? a.cond).slice(0, 80)));
      btn("Remover", () => {
        const i = s.actors.indexOf(a);
        s.actors.splice(i, 1);
        if (s.focus === a.id) s.focus = (s.actors[i] || s.actors[0])?.id || "";
      });
    }
    box.append(row);
  }
  $("#log").innerHTML =
    s.log
      .map(
        (x) =>
          `<p class="item"><small>${e(x.time)} · ${e(x.who)} ${x.secret ? " · PRIVADO" : ""}</small> ${e(x.text)}</p>`,
      )
      .join("") || "<p>As próximas rolagens aparecerão aqui.</p>";
}
window.addEventListener("mesa-exit", () => privateDice(false));
window.addEventListener("hubpg-rolagem", ({ detail: r }) =>
  record(
    r.n +
      "d" +
      r.faces +
      " [" +
      r.resultados.join(", ") +
      "] " +
      (r.mod >= 0 ? "+" : "") +
      r.mod +
      " = " +
      r.total,
    secret,
  ),
);
