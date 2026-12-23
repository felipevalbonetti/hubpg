import { visibleRecords, campaignRows } from "./registros.js";
import {
  $,
  area,
  notice,
  sheets,
  sheetOptions,
  escape as e,
  load,
  uid,
  systems,
  sysOptions,
  data,
  save,
  form,
  textDialog,
  options,
} from "./base.js?v=17";

const clients = new Map();
let peer,
  host,
  timeout,
  active = false,
  starting = false;
let me = { name: "Mestre", id: "gm", role: "gm" },
  remote,
  members = [],
  messages = [];
const invite = new URLSearchParams(location.search);
let localMaster = !invite.get("sala") && localStorage.getItem("hubpg-modo") !== "player";
export const gm = () => !host && localMaster;
export function modeMaster(master) {
  if (peer || starting) return;
  localMaster = master;
  localStorage.setItem("hubpg-modo", master ? "gm" : "player");
  update();
}
export const isBusy = () => !!peer || starting;
export function remember(title) {
  if (!title) return;
  const k = "hubpg-historico",
    list = JSON.parse(localStorage.getItem(k) || "[]");
  localStorage.setItem(k, JSON.stringify([title, ...list.filter((x) => x !== title)].slice(0, 100)));
}
const linked = HubPGDados.lerLocal().lista.find((c) => c.id === invite.get("campanha"));
if (linked) {
  remember(linked.titulo);
  const defaults = { title: linked.titulo, system: HubPGSistemas.daCampanha(linked).id };
  for (const key of ["title", "system"]) {
    if (!data.linkedDefaults || data[key] === data.linkedDefaults[key]) data[key] = defaults[key];
  }
  data.linkedDefaults = defaults;
}
function publicRecords() {
  return [...campaignRows(linked), ...visibleRecords(data.registros)];
}
export function individual(fn) {
  if (gm() && active)
    for (const client of clients.values())
      send(client.conn, { type: "board", value: fn(client.id, client.role) });
}
export const view = () => remote || (gm() ? data : snapshot());
export const spectator = () => me.role === "watch";
export const mine = (id) => id === me.id;
export const roomOpen = () => active;
export const liveInvite = () =>
  gm() && active && peer?.id ? location.href.split(/[?#]/)[0] + "?sala=" + peer.id.slice(6) : "";
export const update = (type = "refresh", detail) =>
  window.dispatchEvent(new CustomEvent("mesa-" + type, { detail }));
const publicPerson = ({ id, name, role }) => ({ id, name, role });
function send(c, msg) {
  if (c?.open) c.send(JSON.stringify(msg));
}
function broadcast(msg) {
  for (const c of clients.values()) send(c.conn, msg);
}
function snapshot() {
  const { title, system, round, focus, actors, tension, torch, log } = data;
  return {
    title,
    system,
    round,
    focus,
    actors,
    tension,
    torch,
    log: log.filter((x) => !x.secret),
    registros: publicRecords(),
    stats: data.stats,
    world: data.world,
    members: [me, ...clients.values()].map(publicPerson),
  };
}
export function sync() {
  if (host) return;
  save();
  if (active) broadcast({ type: "sync", value: snapshot() });
  update();
}
function addLog(who, text, secret = false) {
  data.log.unshift({ who, text, secret, time: new Date().toLocaleTimeString("pt-BR") });
  data.log.length = Math.min(data.log.length, 100);
  sync();
}
export function record(text, secret = false) {
  if (spectator()) return notice("Espectadores não enviam rolagens.");
  if (host) send(host, { type: "roll", text, secret });
  else addLog(me.name, text, secret);
}
export function transmit(type, value) {
  if (!host && active) broadcast({ type, value });
}
export function request(type, value) {
  if (host) send(host, { type, value });
}
function readable(record, level = 0) {
  if (level > 8 || record === null) return "";
  if (typeof record !== "object") return String(record);
  return Object.entries(record)
    .filter(
      ([k, v]) =>
        v !== "" &&
        v != null &&
        (!level ? !["id", "atualizado", "campanha", "modeloLocal"].includes(k) : true),
    )
    .map(([k, v]) => {
      const text = readable(v, level + 1);
      return text
        ? "  ".repeat(level) + k.replaceAll("_", " ") + (typeof v === "object" ? "\n" : ": ") + text
        : "";
    })
    .filter(Boolean)
    .join("\n");
}
function validAudio(v) {
  return (
    typeof v === "string" &&
    v.length < 850000 &&
    /^data:audio\/(webm|ogg|mp4)(;codecs=[\w.,-]+)?;base64,/i.test(v)
  );
}
export function radio(value) {
  if (spectator() || !active || !validAudio(value))
    return notice("Para enviar, entre na sala e use um clipe de áudio curto.");
  if (host) request("radio", value);
  else transmit("radio", value);
  notice("Áudio enviado à sala.");
}
function chat(msg) {
  messages.push(msg);
  if (messages.length > 80) messages.shift();
  update("chat");
}
function dispatch(c, msg) {
  if (c.role === "watch") return;
  if (msg.type === "roll" && typeof msg.text === "string")
    addLog(c.name, msg.text.slice(0, 300), !!msg.secret);
  if (msg.type === "radio" && validAudio(msg.value)) {
    const clip = { type: "radio", value: msg.value, name: c.name };
    broadcast(clip);
    update("radio", clip);
  }
  if (msg.type === "inventory") update("inventory", msg.value);
  if (msg.type === "blind") {
    const { n, faces, mod } = msg.value || {};
    if (
      ![4, 6, 8, 10, 12, 20, 100].includes(faces) ||
      !Number.isInteger(n) ||
      n < 1 ||
      n > 100 ||
      !Number.isInteger(mod) ||
      Math.abs(mod) > 999
    )
      return;
    const rolls = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * faces));
    addLog(
      c.name,
      n +
        "d" +
        faces +
        " [" +
        rolls.join(", ") +
        "] " +
        (mod >= 0 ? "+" : "") +
        mod +
        " = " +
        rolls.reduce((a, b) => a + b, mod),
      true,
    );
    notice("Rolagem secreta de " + c.name + " no histórico de combate.");
  }
  if (msg.type === "solve") update("solve", { id: c.id, answer: msg.value, name: c.name });
  if (msg.type === "move") update("move", { owner: c.id, move: msg.value });
  if (msg.type === "sheet" && typeof msg.value === "string") {
    c.sheet = msg.value.slice(0, 80000);
    notice(c.name + " enviou uma ficha ao mestre.");
    update();
  }
  if (msg.type === "chat" && typeof msg.text === "string") {
    const to = typeof msg.to === "string" ? msg.to : "all";
    const line = { type: "chat", name: c.name, text: msg.text.slice(0, 700), private: to !== "all" };
    if (to === "all") {
      broadcast(line);
      chat(line);
    } else {
      if (to === "gm" || c.id === "gm") chat(line);
      send(clients.get(to)?.conn, line);
      if (c.id !== to) send(c.conn, line);
    }
  }
}
function receive(c, raw) {
  if (typeof raw !== "string" || raw.length > 2500000) return;
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }
  if (!msg?.type) return;
  if (c === host) {
    if (msg.type === "sync") {
      remote = msg.value;
      members = remote.members;
      update();
    }
    if (msg.type === "radio" && validAudio(msg.value)) update("radio", msg);
    if (msg.type === "chat") chat(msg);
    if (["board", "sound", "handout", "scene", "case", "solved", "vision", "strike"].includes(msg.type))
      update(msg.type, msg.value);
    return;
  }
  if (!clients.has(c.peer)) {
    if (msg.type !== "hello" || typeof msg.name !== "string" || clients.size >= 12) return c.close();
    const name = msg.name.trim().slice(0, 32),
      role = msg.role === "watch" ? "watch" : "player";
    if (!confirm("Permitir " + name + " como " + (role === "watch" ? "espectador" : "jogador") + "?"))
      return c.close();
    clients.set(c.peer, { id: c.peer, role, name, conn: c });
    sync();
    update("joined");
    return;
  }
  dispatch(clients.get(c.peer), msg);
}
function close() {
  clearTimeout(timeout);
  starting = false;
  const old = peer;
  peer = null;
  active = false;
  host = null;
  clients.clear();
  remote = null;
  messages = [];
  members = [];
  me = { name: "Mestre", id: "gm", role: "gm" };
  old?.destroy();
  $("#status").textContent = "Mesa local";
  $("#sair").hidden = true;
  if ($("#lobby")) {
    $("#lobby").elements.role.value = gm() ? "gm" : "player";
    $("#lobby").elements.role.onchange();
  }
  update("exit");
  update();
}
$("#sair").onclick = close;
window.addEventListener("beforeunload", (ev) => {
  if (peer) {
    ev.preventDefault();
    ev.returnValue = true;
  }
});
function opened(label) {
  clearTimeout(timeout);
  active = true;
  localStorage.setItem("hubpg-modo", gm() ? "gm" : "player");
  remember(view().title);
  $("#status").textContent = label;
  update();
}
async function start(name, role, code) {
  if (peer || starting) return;
  if (
    role === "gm" &&
    publicRecords().length &&
    !confirm(
      "Os jogadores e espectadores verão os personagens, as sessões e os registros públicos da campanha. Abrir a sala?",
    )
  )
    return;
  starting = true;
  localMaster = role === "gm";
  $("#status").textContent = "Conectando…";
  update();
  $("#sair").hidden = false;
  try {
    if (!window.Peer) await load("assets/vendor/peerjs.min.js");
    if (!starting) return;
    starting = false;
    const id = "hubpg-" + (code || uid().replaceAll("-", "").slice(0, 16));
    const p = (peer = new Peer(role === "gm" ? id : undefined, { debug: 0 }));
    me = { name, role, id: "gm" };
    function fail() {
      if (peer === p) {
        close();
        notice("Conexão indisponível. Confira o código e a rede ou tente novamente.");
      }
    }
    timeout = setTimeout(fail, 28000);
    p.on("error", (err) => {
      if (active && gm() && err.type === "webrtc") notice("Falha na conexão de um participante.");
      else fail();
    });
    p.on("disconnected", () => {
      if (peer === p) notice("Servidor de conexão desconectado. Para novos convites, reabra a sala.");
    });
    p.on("open", (user) => {
      if (role === "gm") {
        opened("Mestre · " + id.slice(6));
        return;
      }
      me.id = user;
      const c = (host = p.connect(id, { reliable: true, serialization: "binary" }));
      c.on("open", () => {
        send(c, { type: "hello", name, role });
        $("#status").textContent = "Aguardando o mestre…";
      });
      c.on("data", (raw) => {
        if (host !== c) return;
        receive(c, raw);
        if (remote && !active) opened((role === "watch" ? "Espectador" : "Jogador") + " · " + code);
      });
      c.on("close", () => {
        if (c === host) {
          close();
          notice("A conexão com o mestre foi encerrada.");
        }
      });
      c.on("error", fail);
    });
    p.on("connection", (c) => {
      if (role !== "gm" || c.serialization !== "binary") return c.close();
      c.on("data", (raw) => {
        if (peer === p) receive(c, raw);
      });
      c.on("close", () => {
        if (clients.delete(c.peer)) {
          sync();
          update("joined");
        }
      });
    });
  } catch {
    close();
    notice("Não consegui abrir a sala. A mesa local continua disponível.");
  }
}
export function room() {
  const code = new URLSearchParams(location.search).get("sala") || "";
  area.innerHTML = `<section id="offline" ${peer ? "hidden" : ""}>
 <article class="arte"><h2>Reúna o grupo</h2><p>Jogue presencialmente com as ferramentas locais ou abra uma sala para conectar até 12 pessoas.</p>
 <form id="lobby"><div class="campos"><label>Seu nome<input name="name" maxlength="32" required placeholder="Apelido"></label>
 <label>Participar como<select name="role">${options({ gm: "Mestre", player: "Jogador", watch: "Espectador" }, gm() ? "gm" : "player")}</select></label>
 <label id="invite">Código da sala<input name="code" value="${e(code)}" pattern="[0-9a-f]{16}" maxlength="16"></label></div>
 <button class="btn" id="open"></button></form><a class="mini" href="#conta">Salas persistentes e arquivos do grupo</a></article>
 <article><h3>Conexão entre participantes</h3><p>Ao abrir ou entrar, o PeerJS ajuda a conectar os navegadores via WebRTC. A conexão pode revelar seu IP aos demais. Use com pessoas de confiança. O mestre aprova cada entrada e precisa manter a aba aberta. Mapas, combatentes e histórico público serão compartilhados. Algumas redes bloqueiam a conexão.</p></article></section>
 <div id="live"></div>
 <article id="config"><h2>Preparar a sessão</h2><form id="settings"><div class="campos"><label>Campanha<input name="title" required maxlength="64" value="${e(data.title)}"></label><label>Sistema<select name="system">${sysOptions(data.system)}</select></label></div>
 <div class="botoes"><button class="mini">Salvar sessão</button><a class="btn" href="#combate">Abrir combate</a><a class="mini" href="#mapa">Ver mapa</a></div></form>
 <p>Cada campanha tem sua própria mesa neste navegador. Alterar o título ou o sistema mantém o mapa e os participantes.</p></article>
 <article id="chat" hidden><h2>Conversas</h2><div id="messages" aria-live="polite"></div>
 <form id="msg" class="botoes"><select name="to" aria-label="Destinatário"></select><input name="text" required maxlength="700" placeholder="Mensagem"><button class="btn">Enviar</button></form><p>As mensagens diretas passam pelo navegador do mestre e chegam ao destinatário. Saem do histórico ao desconectar.</p></article>`;
  const f = $("#lobby");
  f.elements.name.value = localStorage.getItem("hubpg-apelido") || "";
  function mode() {
    const master = f.elements.role.value === "gm";
    $("#invite").hidden = master;
    f.elements.code.disabled = master;
    f.elements.code.required = !master;
    $("#open").textContent = master ? "Criar sala" : "Entrar na sala";
  }
  f.elements.role.onchange = () => {
    mode();
    $("#config").hidden = f.elements.role.value !== "gm";
  };
  mode();
  form("#lobby", (v) => {
    if (v.name.trim()) {
      start(v.name.trim(), v.role, v.code);
    }
  });
  form("#settings", (v) => {
    data.title = v.title;
    data.system = v.system;
    remember(data.title);
    sync();
    notice("Sessão salva.");
  });
  form("#msg", (v, f) => {
    const msg = { ...v, type: "chat" };
    host ? send(host, msg) : dispatch(me, msg);
    f.elements.text.value = "";
  });
  paintRoom();
}
export function paintRoom() {
  if (!$("#live")) return;
  $("#offline").hidden = !!peer || starting;
  $("#config").hidden = !gm() || !!peer || $("#lobby").elements.role.value !== "gm";
  $("#chat").hidden = !active;
  $("#live").replaceChildren();
  if (!active) return;
  const master = gm(),
    list = master ? snapshot().members : members;
  $("#live").innerHTML = `<article><h2>${e(view().title)}</h2>
 ${master ? '<div class="botoes"><input id="greeting" aria-label="Convite" placeholder="Mensagem de convite"><button class="btn" id="copy">Copiar convite</button></div>' : ""}
 <div id="members"></div>
 ${!master && !spectator() ? '<div class="botoes"><select id="share">' + sheetOptions() + '</select><button class="mini" id="pass">Enviar ficha ao mestre</button></div><p>Envie uma cópia de todos os campos, incluindo notas, sem o retrato. Reenvie para atualizar.</p>' : ""}</article>`;
  for (const c of list) {
    const row = document.createElement("div");
    row.className = "linha item";
    row.textContent = c.name + " · " + { gm: "Mestre", player: "Jogador", watch: "Espectador" }[c.role];
    const person = clients.get(c.id);
    if (person) {
      if (person.sheet) {
        const b = document.createElement("button");
        b.className = "mini";
        b.textContent = "Ver ficha";
        b.onclick = () => textDialog(c.name, person.sheet);
        row.append(b);
      }
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = "Remover";
      b.onclick = () => person.conn.close();
      row.append(b);
    }
    $("#members").append(row);
  }
  if (master)
    $("#copy").onclick = async () => {
      const url = location.href.split(/[?#]/)[0] + "?sala=" + peer.id.slice(6);
      const text = ($("#greeting").value || "Venha jogar " + data.title) + " " + url;
      try {
        await navigator.clipboard.writeText(text);
        notice("Convite copiado.");
      } catch {
        textDialog("Convite", text);
      }
    };
  if ($("#pass"))
    $("#pass").onclick = () => {
      const f = sheets().find((x) => x.id === $("#share").value);
      if (!f) return notice("Escolha uma ficha.");
      const { foto, fotoStand, enquadramento, ...rest } = f;
      const value = readable(rest);
      if (value.length > 80000) return notice("Ficha muito grande para o envio.");
      request("sheet", value);
      notice("Ficha enviada.");
    };
  const select = $("#msg select");
  select.innerHTML = options(
    {
      all: "Todo o grupo",
      ...Object.fromEntries(list.filter((p) => p.id !== me.id).map((p) => [p.id, "Direta · " + p.name])),
    },
    select.value,
  );
  $("#msg").hidden = spectator();
  drawChat();
}
function drawChat() {
  const box = $("#messages");
  if (!box) return;
  box.innerHTML = messages
    .map((m) => "<p><b>" + e(m.name) + (m.private ? " · direta" : "") + "</b> " + e(m.text) + "</p>")
    .join("");
  box.scrollTop = box.scrollHeight;
}
window.addEventListener("mesa-chat", drawChat);
export const players = () => snapshot().members.filter((m) => m.role === "player");
export function direct(id, type, value) {
  if (!gm() || !active) return;
  send(clients.get(id)?.conn, { type, value });
}
