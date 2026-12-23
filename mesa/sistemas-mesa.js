import {
  $,
  area,
  data,
  get,
  put,
  suffix,
  escape as e,
  options,
  systems,
  sheets,
  notice,
  form,
  uid,
  pick,
} from "./base.js?v=17";
import { gm, transmit, view, sync, roomOpen } from "./sala.js?v=17";
import { display } from "./cenas.js?v=17";
import { visions } from "./investigacao.js";
const dice = (n) => 1 + Math.floor(Math.random() * n);
const modes = {
  ordem: ["Grimório", "Ritual", "Elemento", "Conjurar"],
  conduta: ["Investigações confidenciais", "Dossiê", "Ocorrência", "Mostrar censurado"],
  dnd5e: ["Livro de magias", "Magia", "Círculo", "Preparar"],
  cyberpunk: ["Clínica de implantes", "Implante", "Custo de humanidade", "Instalar"],
  shadowdark: ["Exploração", "Sala", "Profundidade", "Explorar"],
  jojo: ["Evolução da Aura", "Poder", "Estágio", "Apresentar"],
  livre: ["Habilidades", "Habilidade", "Tipo", "Apresentar"],
};
const monsters = [
  ["Rato gigante", 7, 12, 25],
  ["Goblin", 7, 15, 50],
  ["Esqueleto", 13, 13, 50],
  ["Lobo", 11, 13, 50],
  ["Orc", 15, 13, 100],
  ["Carniçal", 22, 12, 200],
  ["Ogro", 59, 11, 450],
  ["Urso-coruja", 59, 13, 700],
  ["Troll", 84, 15, 1800],
  ["Dragão vermelho adulto", 256, 19, 18000],
];
const thresholds = [
  [25, 50, 75, 100],
  [50, 100, 150, 200],
  [75, 150, 225, 400],
  [125, 250, 375, 500],
  [250, 500, 750, 1100],
  [300, 600, 900, 1400],
  [350, 750, 1100, 1700],
  [450, 900, 1400, 2100],
  [550, 1100, 1600, 2400],
  [600, 1200, 1900, 2800],
  [800, 1600, 2400, 3600],
  [1000, 2000, 3000, 4500],
  [1100, 2200, 3400, 5100],
  [1250, 2500, 3800, 5700],
  [1400, 2800, 4300, 6400],
  [1600, 3200, 4800, 7200],
  [2000, 3900, 5900, 8800],
  [2100, 4200, 6300, 9500],
  [2400, 4900, 7300, 10900],
  [2800, 5700, 8500, 12700],
];
let selected = "";
export async function special() {
  const sys = Object.hasOwn(modes, view().system) ? view().system : "livre";
  const chars = sheets().filter((f) => f.sistema === sys),
    active = chars.find((f) => f.id === selected) || chars[0],
    key = "recursos" + suffix + "/" + sys + "/" + (active?.id || "mesa");
  const saved = await get(key);
  const state = saved || {
    rows: [],
    nex: 5,
    aff: "Nenhuma",
    human: Number(active?.atuais?.hum ?? active?.maximos?.hum ?? 80),
    money: 1000,
    events: [],
    hp: Number(active?.atuais?.pv ?? active?.maximos?.pv ?? 10),
    max: Number(active?.maximos?.pv ?? active?.atuais?.pv ?? 10),
  };
  if (!saved && active) {
    const source = { ordem: "habilidades", jojo: "poderes", dnd5e: "magias" }[sys];
    if (source)
      for (const v of active.listas?.[source] || [])
        if (v.nome)
          state.rows.push({
            name: v.nome,
            text: v.texto || "",
            tag: String(v.circulo ?? v.custo ?? "1"),
            id: uid(),
          });
  }
  if (location.hash !== "#regras") return;
  const [title, what, tag, action] = modes[sys];
  function save() {
    return put(key, state);
  }
  function log(message) {
    state.events.unshift(message);
    state.events.length = Math.min(40, state.events.length);
    save();
    $("#events").textContent = state.events.join("\n");
  }
  function section(title, content) {
    const a = document.createElement("article");
    a.innerHTML = "<h2>" + title + "</h2>" + content;
    area.append(a);
    return a;
  }
  area.innerHTML = `<article class="arte"><small>Recursos da sessão · salvos à parte da ficha</small><h2>${e(systems[sys].nome)}</h2><select id="hero">${chars.length ? options(Object.fromEntries(chars.map((f) => [f.id, f.ident.nome || "Personagem"])), active.id) : "<option>Registro da mesa</option>"}</select></article>`;
  $("#hero").onchange = (ev) => {
    selected = ev.target.value;
    special();
  };
  function play(x) {
    const censored = sys === "conduta" ? x.text.replace(/\[\[[\s\S]*?\]\]/g, "████") : x.text;
    const scene = {
      type: "intro",
      name: x.name,
      text: censored.slice(0, 4000),
      src: active?.fotoStand || active?.foto || "",
      track: "",
      camera: "zoom",
      cue: sys === "jojo" ? "laserSmall_000" : "bell_01",
      delay: 0.5,
    };
    if (gm() && roomOpen() && confirm("Apresentar também aos participantes conectados?"))
      transmit("scene", scene);
    display(scene);
  }
  if (sys === "ordem") {
    section(
      "Exposição paranormal",
      `<label>NEX · <b id="nexLabel">${state.nex}%</b><input id="nex" type="range" max="100" step="1" value="${state.nex}"></label><label>Afinidade<select id="affinity">${options(Object.fromEntries(["Nenhuma", "Sangue", "Conhecimento", "Energia", "Morte", "Medo"].map((x) => [x, x])), state.aff)}</select></label><button class="mini" id="madness">Sentir efeito de insanidade</button>`,
    );
    $("#nex").oninput = (ev) => {
      state.nex = +ev.target.value;
      $("#nexLabel").textContent = state.nex + "%";
      save();
    };
    $("#affinity").onchange = (ev) => {
      state.aff = ev.target.value;
      save();
    };
    const san = active?.atuais?.san;
    const stress = san == null ? 0 : san <= 0 ? 3 : san <= 5 ? 2 : 1;
    if (san != null) $("#madness").textContent = "Testar efeito · " + san + " SAN";
    $("#madness").onclick = () => visions(Math.max(stress, state.nex >= 75 ? 3 : state.nex >= 35 ? 2 : 1));
  }
  if (sys === "dnd5e") {
    section(
      "Descanso",
      `<div class="campos"><label>PV<input type="number" id="shp" value="${state.hp}"></label><label>Máximo<input id="smx" type="number" value="${state.max}"></label></div><div class="botoes"><button class="mini" id="short">Curto · gastar dado</button><button class="mini" id="long">Longo · recuperar PV e usos</button></div>`,
    );
    for (const id of ["shp", "smx"])
      $("#" + id).onchange = (ev) => {
        state[id === "shp" ? "hp" : "max"] = Math.max(0, +ev.target.value);
        save();
      };
    $("#short").onclick = () => {
      const n = Number(prompt("Faces do dado de vida", "8"));
      if (![6, 8, 10, 12].includes(n)) return;
      const heal = Math.max(0, dice(n) + (Number(prompt("Modificador de Constituição", "0")) || 0));
      state.hp = Math.min(state.max, state.hp + heal);
      $("#shp").value = state.hp;
      log("Descanso curto · cura rolada " + heal);
    };
    $("#long").onclick = () => {
      state.hp = state.max;
      state.rows.forEach((x) => (x.used = 0));
      log("Descanso longo");
      specialAfterSave();
    };
    section(
      "Bestiário e encontro · 5e 2014",
      `<small>Seleção de estatísticas do <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noopener">SRD 5.1</a> de Wizards of the Coast · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Grupo do mesmo nível.</small>
 <select id="beast">${options(Object.fromEntries(monsters.map(([n, h, a, x], i) => [i, n + " · " + h + " PV · CA " + a + " · " + x + " XP"])))}</select>
 <div class="campos">${["Nível", "Heróis", "Criaturas"].map((s, i) => "<label>" + s + '<input id="enc' + i + '" type="number" min="1" max="20" value="' + [1, 4, 1][i] + '"></label>').join("")}</div><output id="difficulty"></output><button class="mini" id="treasure">Gerar tesouro</button>`,
    );
    function difficulty() {
      const [lv, p, n] = [0, 1, 2].map((i) => Math.min(20, Math.max(1, Math.floor(+$("#enc" + i).value))));
      const multi = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5][
        (n === 1 ? 1 : n === 2 ? 2 : n <= 6 ? 3 : n <= 10 ? 4 : n <= 14 ? 5 : 6) +
          (p < 3 ? 1 : p >= 6 ? -1 : 0)
      ];
      const xp = monsters[+$("#beast").value][3] * n;
      $("#difficulty").textContent =
        ["Trivial", "Fácil", "Médio", "Difícil", "Mortal"][
          thresholds[lv - 1].filter((t) => t * p <= xp * multi).length
        ] +
        " · " +
        xp +
        " XP · " +
        xp * multi +
        " XP ajustados";
    }
    for (const el of $("#beast").parentElement.querySelectorAll("input,select")) el.oninput = difficulty;
    difficulty();
    $("#treasure").onclick = () => {
      const result =
        dice(20) * Math.max(1, +$("#enc0").value) +
        " PO e " +
        pick(["uma gema leitosa", "um mapa incompleto", "um anel de bronze", "uma poção de cura"]);
      log(result);
      notice(result);
    };
  }
  if (sys === "cyberpunk") {
    section(
      "Mercado clandestino",
      `<div class="campos"><label>Humanidade<input id="human" type="number" value="${state.human}"></label><label>Eurodólares<input id="money" type="number" value="${state.money}"></label></div><div id="shop" class="botoes"></div>`,
    );
    for (const k of ["human", "money"])
      $("#" + k).onchange = (ev) => {
        state[k] = +ev.target.value;
        save();
      };
    for (const [name, price, cost] of [
      ["Retina térmica", 200, 4],
      ["Mão magnética", 350, 5],
      ["Modulador", 100, 2],
    ]) {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = name + " · " + price + " eb";
      b.onclick = () => {
        if (state.money < price) return notice("Saldo insuficiente.");
        state.money -= price;
        $("#money").value = state.money;
        state.rows.push({ name, tag: String(cost), text: "Mercado da mesa", id: uid() });
        log("Comprou " + name);
        render();
      };
      $("#shop").append(b);
    }
    section(
      "NET · simulação de intrusão",
      '<div class="terminal"><p id="pattern"></p><div id="glyphs" class="botoes"></div><output id="access"></output></div>',
    );
    const symbols = ["△", "◇", "○", "□"],
      pattern = Array.from({ length: 6 }, () => pick(symbols));
    let cursor = 0;
    $("#pattern").textContent = "Rota · " + pattern.join(" ");
    for (const s of symbols) {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = s;
      b.onclick = () => {
        cursor = s === pattern[cursor] ? cursor + 1 : 0;
        $("#access").textContent = cursor === 6 ? "Nó aberto · arquivo recuperado" : cursor + " / 6";
        if (cursor === 6) {
          log("Acesso ao nó fictício");
          cursor = 0;
        }
      };
      $("#glyphs").append(b);
    }
  }
  if (sys === "shadowdark") {
    section(
      "Tocha de exploração",
      '<h2 id="flame"></h2><div class="botoes"><button class="mini" id="light">Acender · 1 hora</button><button class="mini" id="extinguish">Apagar</button><button class="mini" id="encounter">Encontro aleatório</button><a class="mini" href="#mapa">Gerar masmorra no mapa</a></div>',
    );
    const flame = $("#flame");
    const tick = () => {
      const sec = Math.max(
        0,
        Math.ceil(((gm() ? data.torch : view().torch) || 0) / 1000 - Date.now() / 1000),
      );
      flame.textContent = sec ? Math.floor(sec / 60) + "min " + (sec % 60) + "s" : "Tocha apagada";
    };
    tick();
    const timer = setInterval(() => (flame.isConnected ? tick() : clearInterval(timer)), 1000);
    for (const [id, minutes] of [
      ["light", 60],
      ["extinguish", 0],
    ]) {
      $("#" + id).disabled = !gm();
      $("#" + id).onclick = () => {
        data.torch = minutes ? Date.now() + 3600000 : 0;
        sync();
        tick();
      };
    }
    $("#encounter").onclick = () => {
      const result = pick([
        "Escada inundada",
        "Patrulha de " + dice(6) + " goblins",
        "Câmara de esporos",
        "Mercador perdido",
        "Rastro de sangue",
        "Poço sem fundo",
      ]);
      log(result);
      notice(result);
    };
  }
  if (sys === "jojo") {
    const axes = systems.jojo.eixos;
    const points = axes.map(({ id }, i) => {
      const r = { A: 5, B: 4, C: 3, D: 2, E: 1 }[active?.escolhas?.[id]] || 0;
      return [160 + Math.sin((i * Math.PI) / 3) * r * 22, 130 - Math.cos((i * Math.PI) / 3) * r * 22];
    });
    section(
      e(active?.ident?.aura || "Perfil do Stand"),
      `<svg class="radarAura" viewBox="0 0 320 260">${[0.2, 0.4, 0.6, 0.8, 1].map((s) => '<polygon fill="none" stroke="#8a7188" points="' + points.map((_, i) => [160 + Math.sin((i * Math.PI) / 3) * s * 110, 130 - Math.cos((i * Math.PI) / 3) * s * 110].join(",")).join(" ") + '"/>').join("")}${points.map((_, i) => '<line x1="160" y1="130" x2="' + (160 + Math.sin((i * Math.PI) / 3) * 110) + '" y2="' + (130 - Math.cos((i * Math.PI) / 3) * 110) + '" stroke="#826579"/>').join("")}<polygon class="pulseAura" fill="#e35cab88" stroke="#ffbcde" points="${points.map((p) => p.join(",")).join(" ")}"/></svg><p>${axes.map((x) => e(x.rotulo + " " + (active?.escolhas?.[x.id] || "–"))).join(" · ")}</p>`,
    );
  }
  function specialAfterSave() {
    save().then(special);
  }
  section(
    title,
    `<form id="resource"><div class="campos"><label>${what}<input name="name" maxlength="70" required></label><label>${tag}<input name="tag" maxlength="80" ${sys === "cyberpunk" ? 'type="number" min="0" required' : ""}></label></div><label>Notas ${sys === "conduta" ? "· use [[segredo]] para censurar" : ""}<textarea name="text" maxlength="3000"></textarea></label><button class="btn">Adicionar</button></form><div id="powers"></div>`,
  );
  section("Registro de ações", '<pre id="events"></pre>');
  $("#events").textContent = state.events.join("\n");
  form("#resource", (v) => {
    state.rows.push({ ...v, id: uid() });
    save();
    render();
    $("#resource").reset();
  });
  function render() {
    const box = $("#powers");
    box.replaceChildren();
    for (const x of state.rows) {
      const row = document.createElement("div");
      row.className = "item";
      row.innerHTML =
        "<h3>" +
        e(x.name) +
        "</h3><small>" +
        e(x.tag) +
        " · " +
        (x.used || 0) +
        " usos</small><p>" +
        e(x.text) +
        '</p><div class="botoes"></div>';
      function button(title, fn) {
        const b = document.createElement("button");
        b.className = "mini";
        b.textContent = title;
        b.onclick = async () => {
          await fn();
          await save();
          render();
        };
        row.lastChild.append(b);
      }
      button(x.on ? (sys === "cyberpunk" ? "Instalado" : "Despreparar") : action, () => {
        if (sys === "cyberpunk") {
          if (x.on) return;
          state.human -= Math.max(0, +x.tag || 0);
          $("#human").value = state.human;
          x.on = true;
        } else if (sys === "dnd5e") x.on = !x.on;
        else if (sys === "shadowdark") x.used = (x.used || 0) + 1;
        else {
          play(x);
          x.used = (x.used || 0) + 1;
        }
        log(
          x.name +
            " · " +
            (sys === "ordem"
              ? "conjuração d20 = " + dice(20)
              : sys === "dnd5e" && !x.on
                ? "Despreparada"
                : action),
        );
        notice(x.name + " · registrado");
      });
      if (sys === "dnd5e" && x.on)
        button("Conjurar", () => {
          x.used = (x.used || 0) + 1;
          log("Conjurou " + x.name);
        });
      if (sys === "jojo")
        button("Evoluir", () => {
          const note = prompt("Nova habilidade ou evolução");
          if (note) {
            x.tag = String((+x.tag || 1) + 1);
            x.text += "\n" + note;
            log(x.name + " · " + note);
          }
        });
      button("Editar", () => {
        x.text = prompt("Descrição", x.text) ?? x.text;
      });
      button("Excluir", async () => {
        if (confirm("Remover este registro?")) {
          await cofre.keep(key, state, "Lixeira");
          state.rows.splice(state.rows.indexOf(x), 1);
        }
      });
      box.append(row);
    }
  }
  render();
}
