import {
  $,
  all,
  area,
  notice,
  escape as e,
  options,
  readFile,
  bitmap,
  download,
  pick,
  systems,
  sysOptions,
  form,
  data,
  suffix,
  save,
  uid,
  textDialog,
} from "./base.js?v=17";
import { gm, transmit, roomOpen, sync } from "./sala.js?v=17";
const kinds = [
  "Personagem",
  "Criatura",
  "Facção",
  "Localidade",
  "NPC",
  "Local",
  "Organização",
  "Acontecimento",
  "Sessão",
  "Item",
  "Habilidade",
  "Documento",
  "Segredo",
];
const custom = {
  conduta: ["Arquivo confidencial", "Pista"],
  ordem: ["Ritual", "Efeito paranormal", "Sanidade"],
  dnd5e: ["Magia", "Espaços de magia"],
  cyberpunk: ["Implante", "Programa", "Terminal"],
  shadowdark: ["Fonte de luz", "Encontro"],
  jojo: ["Stand", "Pose", "Poder de Aura"],
  livre: ["Regra da casa"],
};
const properties = {
  "Arquivo confidencial": ["Protocolo", "Nível de acesso", "Investigador"],
  Pista: ["Local de coleta", "Ligação com o caso"],
  Ritual: ["Elemento", "Círculo", "Execução", "Custo em PE", "Alcance"],
  "Efeito paranormal": ["Origem", "Duração", "Resistência"],
  Sanidade: ["Agente", "Trauma"],
  Magia: ["Nível", "Escola", "Tempo de conjuração", "Alcance", "Componentes", "Duração"],
  "Espaços de magia": ["Conjurador", "Círculo"],
  Implante: ["Região do corpo", "Custo em humanidade", "Preço", "Instalado em"],
  Programa: ["Classe", "ATQ", "DEF", "REZ"],
  Stand: [
    "Usuário",
    "Aparência",
    "Habilidade",
    "Fraqueza",
    "Poder",
    "Velocidade",
    "Alcance",
    "Durabilidade",
    "Precisão",
    "Potencial",
  ],
  Pose: ["Postura", "Gesto", "Expressão", "Frase de efeito"],
  "Poder de Aura": ["Aura", "Ação", "Alcance", "Duração"],
  "Fonte de luz": ["Portador", "Duração"],
  Encontro: ["Inimigos", "Dificuldade", "Tesouro"],
  Item: ["Tipo", "Peso", "Raridade", "Valor", "Dano ou bônus"],
  Habilidade: ["Personagem", "Custo", "Recarga"],
};
function description(x) {
  return [
    Object.entries(x.props || {})
      .filter(([, value]) => value)
      .map(([key, value]) => key + ": " + value)
      .join("\n"),
    x.body,
  ]
    .filter(Boolean)
    .join("\n");
}
function npc() {
  return {
    name:
      pick(["Mira", "Cassian", "Rui", "Helena", "Bento", "Vega", "Marlon", "Nara"]) +
      " " +
      pick(["Ventura", "Luz", "Nero", "Prado", "Reis", "Corvo", "Duarte"]),
    kind: "NPC",
    body: [
      pick([
        "Uma cicatriz no queixo",
        "Olhos de cores diferentes",
        "Cabelo platinado",
        "Uma tatuagem de serpente",
      ]),
      pick(["Impaciente", "Cauteloso", "Bem-humorado", "Reservado"]) +
        ", trabalha como " +
        pick(["guia", "comerciante", "informante", "médico", "mercenário", "artista"]) +
        ".",
      "Quer " +
        pick([
          "pagar uma dívida",
          "encontrar um irmão",
          "vingar uma traição",
          "desaparecer sem deixar rastro",
          "roubar uma relíquia",
        ]) +
        ".",
    ].join("\n"),
    secret: pick([
      "Trabalha para o inimigo.",
      "Usa uma identidade falsa.",
      "Viu o crime e mentiu.",
      "Protege alguém do grupo.",
      "Tem uma cópia da chave.",
    ]),
  };
}
function cardImage(x) {
  const canvas = document.createElement("canvas");
  canvas.width = 720;
  const c = canvas.getContext("2d");
  c.font = "26px sans-serif";
  const lines = [];
  for (const par of (x.name + "\n\n" + publicBody(x)).split("\n")) {
    let line = "";
    for (const word of par.split(" ")) {
      if (c.measureText(line + word).width > 590) {
        lines.push(line);
        line = "";
      }
      line += word + " ";
    }
    lines.push(line);
  }
  canvas.height = Math.max(620, lines.length * 36 + 190);
  c.fillStyle = "#1c1523";
  c.fillRect(0, 0, 720, canvas.height);
  c.strokeStyle = "#edba71";
  c.lineWidth = 3;
  c.strokeRect(24, 24, 672, canvas.height - 48);
  c.fillStyle = "#edba71";
  c.font = "bold 22px sans-serif";
  c.fillText("HubPG   /   " + x.kind.toUpperCase(), 60, 90);
  c.fillStyle = "#fff8eb";
  lines.forEach((s, i) => {
    c.font = i ? "26px sans-serif" : "bold 38px Georgia";
    c.fillText(s, 60, 149 + i * 36, 590);
  });
  download(canvas.toDataURL(), "carta.png");
}
function publicBody(x) {
  return description(x).replace(/\[\[[\s\S]*?\]\]/g, "██████");
}
window.addEventListener("mesa-handout", (ev) => {
  if (typeof ev.detail === "string") textDialog("O mestre revelou", ev.detail.slice(0, 6000));
});
export function journal() {
  const s = data.system;
  const types = [...(custom[s] || custom.livre), ...kinds];
  area.innerHTML = `<article><div class="linha"><h2>Arquivo privado · ${e(data.title)}</h2><button class="mini" id="npc">Gerar NPC</button></div>
 <p>${e(systems[s].nome)} · Troque o sistema na sala para mudar os tipos de registro. Tudo fica privado até você escolher revelar.</p>
 <form id="entry">
 <div class="campos"><label>Categoria<select name="kind">${types.map((v) => "<option>" + v + "</option>").join("")}</select></label><label>Título<input name="name" required maxlength="120"></label><label>Data<input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}"></label></div>
 <div class="campos" id="props"></div><label id="desc">Descrição · coloque trechos censurados entre [[colchetes duplos]]<textarea name="body" maxlength="4800"></textarea></label>
 <label>Segredo do mestre<input name="secret" placeholder="Nunca entra na carta nem é enviado ao grupo"></label>
 <label>Usos, espaços ou pontos máximos<input name="max" min="0" max="10000" type="number" placeholder="Opcional"></label>
 <div class="botoes"><button class="btn">Salvar registro</button><button type="reset" class="mini">Limpar</button></div></form>
 ${s === "cyberpunk" ? '<div class="terminal"><strong>NET / terminal local</strong><p>Use listar, ler 1 ou limpar.</p><pre id="output"></pre><form id="cmd"><input name="cmd" aria-label="Comando" placeholder="&gt; listar"></form></div>' : ""}
 </article>
 <article><div class="linha"><h2>Arquivo e linha do tempo</h2><button class="mini" id="renew">Nova cena</button></div>
 <div class="botoes"><input type="search" id="search" placeholder="Buscar registros"><select id="filterKind" aria-label="Categoria"><option value="">Todas as categorias</option>${[...new Set([...types, ...data.cards.map((c) => c.kind)])].map((t) => "<option>" + e(t) + "</option>").join("")}</select></div>
 <div id="cards"></div></article>`;
  const f = $("#entry"),
    el = f.elements;
  let editing;
  const hints = {
    Stand: "Nome do usuário, aparência, fraqueza, poder e alcance. Use a ficha de JoJo para as notas A a E.",
    Pose: "Postura, gesto, expressão e frase de efeito.",
    Magia: "Nível, escola, componentes, alcance, duração e efeito.",
    Item: "Tipo, raridade, peso, preço, dano e propriedades.",
    Implante: "Local, custo em humanidade e melhorias.",
    Ritual: "Elemento, círculo, custo e efeitos.",
    Sessão: "Resumo, decisões e consequências.",
    "Arquivo confidencial": "Use [[nome]] para ocultar o conteúdo ao revelar.",
  };
  el.kind.onchange = () => {
    const type = el.kind.value;
    el.body.placeholder = hints[type] || "Detalhes, regras ou história";
    $("#props").innerHTML = (properties[type] || [])
      .map((key, i) => {
        const field =
          type === "Stand" && i >= 4
            ? '<select name="prop' +
              i +
              '">' +
              options({ "": "Sem nota", A: "A", B: "B", C: "C", D: "D", E: "E" }) +
              "</select>"
            : '<input maxlength="80" name="prop' + i + '">';
        return "<label>" + key + field + "</label>";
      })
      .join("");
    $("#props").hidden = !properties[type];
  };

  el.kind.onchange();
  function fill(x) {
    editing = null;
    f.reset();
    for (const k of ["name", "kind", "body", "secret", "max", "date"]) if (x[k] != null) el[k].value = x[k];
    el.kind.onchange();
    (properties[x.kind] || []).forEach((key, i) => (el["prop" + i].value = x.props?.[key] || ""));
    el.name.focus();
  }
  f.onreset = () => {
    editing = null;
    queueMicrotask(() => {
      if (!editing) el.kind.onchange();
    });
  };
  $("#npc").onclick = () => fill(npc());
  form("#entry", (v) => {
    v.props = {};
    (properties[v.kind] || []).forEach((key, i) => {
      v.props[key] = v["prop" + i];
      delete v["prop" + i];
    });
    const old = data.cards.find((x) => x.id === editing);
    const x = {
      ...v,
      max: +v.max,
      remaining: Math.min(old?.max ? old.remaining : +v.max, +v.max),
      id: editing || uid(),
      system: s,
    };
    if (old) Object.assign(old, x);
    else data.cards.unshift(x);
    save();
    f.reset();
    draw();
  });
  $("#renew").onclick = () => {
    if (confirm("Recuperar os usos de habilidades e poderes de Aura?")) {
      for (const x of data.cards) if (["Habilidade", "Poder de Aura"].includes(x.kind)) x.remaining = x.max;
      save();
      draw();
    }
  };
  function draw() {
    const list = $("#cards");
    list.replaceChildren();
    for (const x of [...data.cards].sort((a, b) => b.date.localeCompare(a.date))) {
      if (
        ($("#filterKind").value && $("#filterKind").value !== x.kind) ||
        !(x.name + " " + description(x)).toLowerCase().includes($("#search").value.toLowerCase())
      )
        continue;
      const row = document.createElement("section");
      row.className = "ficha-item";
      row.innerHTML = `<small>${e(x.date)} · ${e(x.kind)} · ${e(systems[x.system]?.nome)}</small><h3>${e(x.name)}</h3><pre>${e(publicBody(x))}</pre><div class="botoes"></div>`;
      const actions = row.lastChild;
      function btn(text, cb) {
        const b = document.createElement("button");
        b.textContent = text;
        b.className = "mini";
        b.onclick = cb;
        actions.append(b);
      }
      if (x.max) {
        actions.append(x.remaining + " / " + x.max);
        for (const n of [-1, 1])
          btn(n > 0 ? "+1" : "−1", () => {
            x.remaining = Math.max(0, Math.min(x.max, x.remaining + n));
            save();
            draw();
          });
      }
      const publicKind = { NPC: "Personagem", Local: "Localidade", Organização: "Facção" }[x.kind] || x.kind;
      if (
        ["Personagem", "Criatura", "Facção", "Localidade", "Sessão", "Acontecimento", "Item"].includes(
          publicKind,
        )
      ) {
        const found = data.registros?.find((r) => r.cardSource === x.id);
        btn(found ? "Atualizar na campanha" : "Publicar na campanha", () => {
          if (!confirm("Compartilhar o título e o texto visível com a campanha? O segredo fica no diário."))
            return;
          const record = {
            kind: publicKind,
            name: x.name,
            when: x.date,
            body: publicBody(x),
            cardSource: x.id,
          };
          if (found) Object.assign(found, record);
          else (data.registros ??= []).push({ ...record, id: uid(), qty: 1 });
          sync();
          draw();
          notice("Registro atualizado na campanha.");
        });
      }
      btn("Editar", () => {
        fill(x);
        editing = x.id;
        f.scrollIntoView();
      });
      if (x.secret || description(x) !== publicBody(x))
        btn("Ver segredo", () => textDialog(x.name, description(x) + "\n" + x.secret));
      if (x.kind !== "Segredo") {
        btn("Baixar carta", () => cardImage(x));
        if (gm())
          btn("Revelar ao grupo", () => {
            if (!roomOpen()) return notice("Primeiro crie uma sala.");
            if (confirm("Revelar o título e a descrição visível a todos?"))
              transmit("handout", x.name + "\n" + publicBody(x));
          });
      }
      btn("Excluir", async () => {
        if (confirm("Excluir este registro?")) {
          await cofre.keep("sessao" + suffix, data, "Lixeira");
          if (!data.cards.includes(x)) return;
          data.cards.splice(data.cards.indexOf(x), 1);
          save();
          draw();
        }
      });
      list.append(row);
    }
    if (!list.children.length) list.textContent = "Nenhum registro encontrado.";
  }
  if ($("#cmd"))
    form("#cmd", (v, form) => {
      const list = data.cards.filter((x) => x.system === "cyberpunk"),
        [cmd, id] = v.cmd.trim().split(" ");
      $("#output").textContent =
        cmd === "listar"
          ? list.map((x, i) => i + 1 + " > " + x.name).join("\n") || "Sem arquivos"
          : cmd === "ler"
            ? list[+id - 1]?.body || "Arquivo ausente"
            : cmd === "limpar"
              ? ""
              : "Comando desconhecido";
      form.reset();
    });
  $("#search").oninput = $("#filterKind").onchange = draw;
  draw();
}
export function clues() {
  let first = null;
  area.innerHTML = `<article><h2>Mural de investigação</h2><p>Arraste os cartões. Dê dois cliques para editar o texto. Toque no alfinete de duas pistas para ligar ou desligar o fio vermelho. O mural é privado.</p><form id="pin"><div class="campos"><label>Pista<input name="note" maxlength="100" required></label><label>Foto opcional${readFile}</label></div><button class="btn">Fixar pista</button></form></article>
 <div class="scroll"><div id="cork"><svg width="930" height="650" id="threads"></svg></div></div>`;
  form("#pin", async (v, f) => {
    const file = f.querySelector("[type=file]").files[0];
    let src = "";
    if (file)
      try {
        src = (await bitmap(file, 290)).toDataURL("image/webp", 0.8);
      } catch (err) {
        return notice(err.message);
      }
    const n = data.clues.length;
    data.clues.push({
      id: uid(),
      note: v.note,
      src,
      x: 20 + (n % 5) * 180,
      y: 25 + (Math.floor(n / 5) % 3) * 202,
    });
    save();
    f.reset();
    draw();
  });
  function lines() {
    $("#threads").innerHTML = data.lines
      .map((pair) => {
        const [a, b] = pair.map((id) => data.clues.find((x) => x.id === id));
        return (
          '<line stroke="#e53445" stroke-width="4" x1="' +
          (a.x + 78) +
          '" y1="' +
          (a.y + 9) +
          '" x2="' +
          (b.x + 78) +
          '" y2="' +
          (b.y + 9) +
          '"/>'
        );
      })
      .join("");
  }
  function draw() {
    all(".pista").forEach((x) => x.remove());
    for (const x of data.clues) {
      const el = document.createElement("div");
      el.className = "pista";
      el.innerHTML =
        '<button aria-label="Ligar pista" class="pin">' +
        (x.id === first ? "◎" : "●") +
        '</button><button aria-label="Apagar pista" class="unpin">×</button>' +
        (x.src ? '<img draggable="false" src="' + x.src + '" alt="">' : "") +
        e(x.note);
      function position() {
        el.style.left = x.x + "px";
        el.style.top = x.y + "px";
      }
      el.firstChild.onclick = () => {
        if (!first) first = x.id;
        else {
          if (first !== x.id) {
            const i = data.lines.findIndex((p) => p.includes(first) && p.includes(x.id));
            if (i >= 0) data.lines.splice(i, 1);
            else data.lines.push([first, x.id]);
            save();
          }
          first = null;
        }
        draw();
      };
      el.children[1].onclick = async () => {
        if (confirm("Retirar esta pista?")) {
          await cofre.keep("sessao" + suffix, data, "Lixeira");
          first = null;
          data.clues.splice(data.clues.indexOf(x), 1);
          data.lines = data.lines.filter((p) => !p.includes(x.id));
          save();
          draw();
        }
      };
      el.ondblclick = (ev) => {
        if (ev.target.closest("button")) return;
        const note = prompt("Editar pista", x.note);
        if (note?.trim()) {
          x.note = note.trim().slice(0, 100);
          save();
          draw();
        }
      };
      el.onpointerdown = (ev) => {
        if (ev.target.closest("button")) return;
        el.setPointerCapture(ev.pointerId);
        const a = ev.clientX - x.x,
          b = ev.clientY - x.y;
        el.onpointermove = (m) => {
          x.x = Math.max(0, Math.min(768, m.clientX - a));
          x.y = Math.max(0, Math.min(642 - el.offsetHeight, m.clientY - b));
          position();
          lines();
        };
        el.onlostpointercapture = () => {
          el.onpointermove = null;
          save();
        };
      };
      $("#cork").append(el);
      position();
    }
    lines();
  }
  draw();
}

export function builder() {
  area.innerHTML = `<article><h2>Crie um sistema da mesa</h2><p>Separe os campos com vírgulas. Nas fórmulas use +, − e * com números e campos. Troque espaços por _ nos nomes compostos. Cada modelo gera fichas com identidade, recursos, habilidades, inventário, história e PDF.</p>
 <form id="builder">
 <label>Nome do sistema<input required name="name" maxlength="50" placeholder="Ex. Ecos do Vale"></label>
 <label>Atributos<input name="attrs" required maxlength="400" value="Força, Agilidade, Vigor"></label>
 <label>Perícias<input name="skills" maxlength="1000" value="Furtividade, Atletismo"></label>
 <label>Valores calculados · uma fórmula por linha<textarea name="formulas" maxlength="1500">Vida = 10 + 2 * Vigor
Esquiva = 8 + Agilidade + Furtividade</textarea></label>
 <button class="btn">Criar modelo</button></form></article>
 <article><h2>Modelos salvos</h2><div id="models"></div></article>`;
  const models = JSON.parse(localStorage.getItem("hubpg-modelos") || "[]");
  function draw() {
    $("#models").innerHTML =
      models
        .map(
          (m) =>
            '<div class="item linha"><span>' +
            e(m.nome) +
            '</span><a class="mini" href="personagem.html?sistema=' +
            encodeURIComponent(m.id) +
            '">Criar personagem</a></div>',
        )
        .join("") || "Nenhum modelo neste navegador.";
  }
  draw();
  form("#builder", (v, f) => {
    const fields = (s, sep = ",") =>
      s
        .split(sep)
        .map((x) => x.trim())
        .filter(Boolean);
    const m = {
      id: "casa-" + uid(),
      nome: v.name.trim(),
      atributos: fields(v.attrs),
      pericias: fields(v.skills),
      formulas: fields(v.formulas.replaceAll("−", "-"), "\n"),
    };
    try {
      if (!m.atributos.length) throw Error("Inclua pelo menos um atributo.");
      definirModelo(m);
      localStorage.setItem("hubpg-modelos", JSON.stringify([...models, m]));
      models.push(m);
      draw();
      f.reset();
      notice("Modelo criado em Fichas por sistema.");
    } catch (err) {
      notice(err.message);
    }
  });
}
