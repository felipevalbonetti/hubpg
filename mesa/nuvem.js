import { $, area, get, put, keys, remove, notice, escape as e, download, sheets } from "./base.js?v=17";
import { roomOpen, liveInvite } from "./sala.js?v=17";
import { legacy } from "./conta.js?v=17";
const service = "https://biblioteca-hubpg.eternalflag256.chatgpt.site";
let win,
  channel,
  accountId,
  label,
  working = false,
  last = "Desconectado",
  roomId = "",
  pending = new Map(),
  conflicts = [],
  reload = false;
const nick = () => localStorage.getItem("hubpg-apelido") || "Aventureiro";
const prefix = "hubpg-campanhas:" + location.pathname.replace(/[^/]*$/, "");
const local = { ficha: "hubpg-fichas", campanha: prefix };
const profileKeys = ["apelido", "avatar", "bio", "titulo", "insignia", "historico", "banner"];
const allowed = /^(sessao|tabuleiro|cenas|recursos|atlas|cinema|provas|mundo|setor)(\/|$)/;
function status(message) {
  last = message;
  if ($("#cloudStatus"))
    $("#cloudStatus").textContent =
      message + (reload ? " · Dados recebidos. Reabra fichas e páginas que já estavam abertas." : "");
  if ($("#cloudIndicator")) {
    $("#cloudIndicator").hidden = !channel;
    $("#cloudIndicator").textContent = conflicts.length
      ? "Resolver alterações"
      : working && message.startsWith("Sincronizando")
        ? "Sincronizando…"
        : message.startsWith("Sincronizado")
          ? "Sincronizado"
          : "Ver conta";
  }
}
function close() {
  channel?.close();
  win?.close();
  channel = win = accountId = null;
  roomId = "";
  conflicts = [];
  label = "";
  for (const fn of pending.values()) fn({ error: "Conexão encerrada." });
  pending.clear();
  status("Desconectado");
  if ($("#cloudStatus")) account();
}
function api(op, params = {}) {
  return new Promise((ok, bad) => {
    if (!channel || win?.closed) return bad(Error("Reconecte sua conta."));
    const id = crypto.randomUUID();
    const timer = setTimeout(() => {
      pending.delete(id);
      bad(Error("Conexão interrompida. Reconecte a conta."));
    }, 40000);
    pending.set(id, (r) => {
      clearTimeout(timer);
      pending.delete(id);
      r.error ? bad(Error(r.error)) : ok(r);
    });
    channel.postMessage({ id, body: { op, nick: nick(), ...params } });
  });
}
window.addEventListener("message", (ev) => {
  if (ev.origin !== service || !win || ev.source !== win || !ev.ports[0] || !ev.data?.hubSync) return;
  accountId = ev.data.hubSync;
  label = ev.data.label;
  channel = ev.ports[0];
  channel.onmessage = ({ data }) => pending.get(data.id)?.(data.result);
  if ($("#cloudStatus")) account();
  syncNow();
});
const lists = async (kind) =>
  kind === "doc" ? (await get("documentos")) || [] : JSON.parse(localStorage.getItem(local[kind]) || "[]");
async function readAll() {
  const records = new Map();
  for (const kind of ["ficha", "campanha", "doc"])
    for (const row of await lists(kind)) records.set(kind + "/" + row.id, row);
  const profile = Object.fromEntries(
    profileKeys.map((k) => [k, localStorage.getItem("hubpg-" + k)]).filter(([, v]) => v),
  );
  if (Object.keys(profile).length) records.set("perfil", profile);
  for (const k of await keys()) if (typeof k === "string" && allowed.test(k)) records.set(k, await get(k));
  return records;
}
async function apply(key, value) {
  const [kind, ...rest] = key.split("/"),
    id = rest.join("/");
  if (key === "perfil") {
    for (const k of profileKeys)
      if (value?.[k]) localStorage.setItem("hubpg-" + k, value[k]);
      else localStorage.removeItem("hubpg-" + k);
    window.dispatchEvent(new Event("hub-avatar"));
  } else if (Object.hasOwn(local, kind) || kind === "doc") {
    if (kind === "ficha" && value) await HubPGRetratos.unpack(value);
    const rows = (await lists(kind)).filter((r) => r.id !== id);
    if (value) rows.unshift(value);
    if (kind === "doc") await put("documentos", rows);
    else localStorage.setItem(local[kind], JSON.stringify(rows));
  } else if (["livros", "tokens", "sons-locais"].includes(kind)) {
    const items = (await get(kind)) || [];
    if (kind === "sons-locais") {
      if (items.some((t) => t.file.name === value.item.file.name && t.file.size === value.item.file.size))
        throw Error("Este áudio já está na mesa.");
    } else {
      if (items.some((t) => t.id === id)) throw Error("O item já está na galeria.");
      await put(id, value.original);
    }
    await put(kind, [value.item, ...items]);
  } else if (allowed.test(key)) {
    if (value === null) await remove(key);
    else await put(key, value);
  } else throw Error("Tipo de registro não reconhecido.");
  window.dispatchEvent(new CustomEvent("hub-import", { detail: { key, value } }));
  reload = true;
}
async function hash(row) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(row ?? null)));
  return Array.from(new Uint8Array(digest)).join(".");
}
// Nunca sobrescrever um editor aberto com uma versão recebida em segundo plano.
function busyEditor(key) {
  const [kind, id] = key.split("/");
  const views = {
    perfil: ["perfil"],
    doc: ["documentos"],
    cenas: ["cenas"],
    tabuleiro: ["mapa"],
    setor: ["mapa"],
    recursos: ["regras"],
    provas: ["pistas"],
    sessao: ["sala", "diario", "mural", "combate", "mundo", "campanha", "sistemas", "regras"],
  };
  if (kind === "ficha")
    return Array.from(document.querySelectorAll(".flutuante iframe")).some(
      (f) => new URL(f.src).searchParams.get("ficha") === id,
    );
  if (["sessao", "setor", "tabuleiro", "provas"].includes(kind) && roomOpen()) return true;
  return views[kind]?.includes(location.hash.slice(1));
}
async function syncNow() {
  if (!channel || working || conflicts.length) return;
  const owner = accountId,
    connection = channel;
  working = true;
  try {
    status("Sincronizando…");
    const metaKey = "sync17/" + owner,
      meta = (await get(metaKey)) || {};
    const cloud = new Map((await api("index")).items);
    const records = await readAll(),
      failed = [];
    for (const k of new Set([...records.keys(), ...cloud.keys(), ...Object.keys(meta)])) {
      if (connection !== channel) return;
      try {
        const old = meta[k],
          rev = cloud.get(k),
          here = records.get(k) ?? null,
          sig = await hash(here);
        const changed = old ? old.sig !== sig : here !== null;
        if (rev && rev !== old?.rev) {
          const remote = await api("load", { key: k });
          if (connection !== channel) return;
          const plain = structuredClone(remote.value);
          if (plain) delete plain.retratosHD;
          const there = await hash(plain);
          if (sig !== there) {
            if (changed || busyEditor(k) || (await hash((await readAll()).get(k))) !== sig) {
              conflicts.push({ key: k, remote, metaKey });
              continue;
            }
            if (here) await cofre.keep(k, here, plain ? "Antes da sincronização" : "Lixeira");
            await apply(k, remote.value);
          }
          meta[k] = { rev: remote.rev, sig: there };
        } else if (changed) {
          const value = k.startsWith("ficha/") && here ? await HubPGRetratos.pack(here) : here;
          if (connection !== channel) return;
          const saved = await api("save", { key: k, value, rev });
          meta[k] = { rev: saved.rev, sig };
        } else continue;
        await put(metaKey, meta);
      } catch (err) {
        if (connection !== channel) return;
        failed.push(k + " · " + err.message);
        if (win?.closed || err.message.includes("Reconecte")) break;
      }
    }
    status(
      failed.length
        ? "Falha em " + failed.length + " registro(s). " + failed[0]
        : conflicts.length
          ? "Resolva as versões diferentes."
          : "Sincronizado às " + new Date().toLocaleTimeString("pt-BR"),
    );
    showConflicts();
    if (conflicts.length && !$("#cloudStatus"))
      notice("Há alterações simultâneas. Escolha uma versão em Conta e nuvem.");
  } catch (err) {
    status(err.message);
  } finally {
    working = false;
  }
}
function showConflicts() {
  const box = $("#conflicts");
  if (!box) return;
  box.replaceChildren();
  for (const item of conflicts) {
    const row = document.createElement("div");
    row.className = "item";
    row.textContent = item.key + " · manter versão ";
    for (const choice of ["local", "da nuvem"]) {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = choice;
      b.onclick = async () => {
        try {
          const { key, remote, metaKey } = item,
            meta = (await get(metaKey)) || {},
            here = (await readAll()).get(key) ?? null;
          if (choice !== "local" && busyEditor(key))
            return notice("Feche a ficha ou saia da sessão ao vivo antes de restaurar.");
          if (choice === "local") {
            if (remote.value) await cofre.keep(key, remote.value, "Conflito");
            meta[key] = { sig: "local", rev: remote.rev };
          } else {
            if (here) await cofre.keep(key, here, "Conflito");
            await apply(key, remote.value);
            meta[key] = { sig: await hash((await readAll()).get(key)), rev: remote.rev };
          }
          await put(metaKey, meta);
          conflicts = conflicts.filter((x) => x !== item);
          showConflicts();
          syncNow();
        } catch (err) {
          notice(err.message);
        }
      };
      row.append(b);
    }
    box.append(row);
  }
}
setInterval(() => {
  if (win?.closed) close();
  else if (channel) syncNow();
}, 15000);
async function versions() {
  const target = $("#copies");
  if (!target) return;
  const id = new URLSearchParams(location.search).get("historico");
  const entries = await cofre.list();
  target.innerHTML = "";

  for (const x of entries) {
    if (id && x.key !== "ficha/" + id) continue;
    const row = document.createElement("div");
    row.className = "item linha";
    const name = x.name || x.key;
    row.innerHTML =
      "<span>" +
      e(x.type + " · " + name + " · " + new Date(x.at).toLocaleString("pt-BR")) +
      '</span><button class="mini">Restaurar</button><button class="mini">Excluir de vez</button>';
    row.querySelector("button").onclick = async () => {
      if (busyEditor(x.key)) return notice("Feche a ficha ou saia da sessão ao vivo antes de restaurar.");
      if (!confirm("Restaurar esta versão? O registro atual, se existir, irá para o histórico.")) return;
      try {
        const record = await cofre.read(x.seq);
        if (!record) return notice("Esta cópia expirou. Atualize a lista.");
        const current = (await readAll()).get(x.key);
        if (current) await cofre.keep(x.key, current, "Antes de restaurar");
        await apply(x.key, record.data);
        notice("Restaurado. Reabra o registro para ver a mudança.");
        versions();
        syncNow();
      } catch (err) {
        notice(err.message || "Confira o espaço livre do navegador.");
      }
    };
    row.lastChild.onclick = async () => {
      if (confirm("Apagar esta cópia de recuperação definitivamente?")) {
        await cofre.remove(x.seq);
        versions();
      }
    };
    target.append(row);
  }
  if (!target.children.length) target.textContent = "Nenhuma versão anterior.";
}
function safe(fn) {
  return async (ev) => {
    ev?.preventDefault();
    try {
      await fn(ev);
    } catch (err) {
      notice(err.message);
    }
  };
}
export function account() {
  area.innerHTML = `<article class="arte"><h2>Conta HubPG</h2><p id="cloudStatus"></p>
 <div class="botoes">${channel ? "<strong>" + e(label) + '</strong><button id="manual" class="btn">Sincronizar agora</button><button class="mini" id="disconnect">Desconectar</button>' : '<button class="btn" id="connectCloud">Conectar com ChatGPT</button>'}</div>
 <small>Conecte apenas em um perfil de navegador seu. A conexão sincroniza os dados locais deste site, incluindo anotações privadas. Para sincronizar a cada 15 segundos, mantenha esta aba da mesa e a janela de conexão abertas. Use o mesmo login em outro aparelho. Limite de 16 MB por registro. Ao desconectar, as cópias locais permanecem no aparelho.</small>
 <div id="conflicts"></div></article>
 <article><h2>Salas persistentes</h2><div id="persistent">Conecte sua conta para acessar o histórico, o mural e os arquivos do grupo.</div></article>
 <article><h2>Histórico e lixeira</h2><small>Até 20 cópias locais por item e tipo. As alterações da ficha são agrupadas em intervalos de 20 segundos.</small><div id="copies"></div></article>
 <button class="mini" id="oldCloud">Acessar cópias antigas no Puter</button>`;
  $("#oldCloud").onclick = legacy;
  if (channel) {
    $("#disconnect").onclick = close;
    $("#manual").onclick = syncNow;
    showConflicts();
    rooms();
  } else
    $("#connectCloud").onclick = () => {
      win = window.open(service + "/conta", "hubpg-cloud", "width=540,height=650");
      status(
        win
          ? "Confirme na janela da conta. Se o login interromper a conexão, clique em Conectar novamente."
          : "Permita a janela de conexão.",
      );
    };
  status(last);
  versions();
}
async function rooms() {
  const wrap = $("#persistent");
  if (!wrap) return;
  wrap.innerHTML =
    '<form class="botoes"><input placeholder="Nome da sala" maxlength="90" required><button class="btn">Criar sala</button></form><form class="botoes"><input placeholder="Código permanente" required><button class="mini">Pedir entrada</button></form><div id="myRooms" class="botoes"></div><section id="cloudRoom"></section>';
  const [create, join] = wrap.querySelectorAll("form");
  for (const form of [create, join])
    form.onsubmit = safe(async () => {
      roomId = (
        await api(form === create ? "create" : "join", {
          [form === create ? "title" : "id"]: form.firstChild.value.trim(),
        })
      ).id;
      rooms();
    });
  try {
    const { ids } = await api("rooms");
    for (const id of ids) {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = id.slice(0, 8);
      wrap.querySelector("#myRooms").append(b);
      b.onclick = () => {
        roomId = id;
        readRoom();
      };
      api("room", { id })
        .then((r) => (b.textContent = r.title))
        .catch(() => (b.textContent += " · pendente"));
    }
    if (roomId) readRoom();
  } catch (err) {
    notice(err.message);
  }
}
async function readRoom() {
  const node = $("#cloudRoom"),
    id = roomId;
  if (!node || !id) return;
  try {
    const r = await api("room", { id });
    if (id !== roomId || !node.isConnected || node.contains(document.activeElement)) return;
    node.innerHTML = `<h2>${e(r.title)}</h2><small>Convite permanente</small><input readonly value="${e(id)}"><h3>Mural</h3><p class="item">${e(r.note || "Sem avisos.")}</p>
 ${r.role !== "player" ? '<button class="mini" id="postNote">Editar aviso</button>' : ""}
 <details><summary>Participantes e permissões</summary><div id="roster"></div></details>
 <h3>Arquivos da campanha</h3><small>Até 60 arquivos de 10 MB cada. PDF, TXT, PNG, JPG ou WebP.</small><div id="roomFiles"></div><input id="sendFile" type="file" accept=".pdf,.txt,.jpg,.png,.webp">
 <h3>Conversa</h3><div id="roomLog">${r.chat.map((x) => "<p><b>" + e(x.name) + "</b> · " + e(x.text) + "</p>").join("")}</div><form id="roomForm" class="botoes"><input name="message" placeholder="Mensagem" maxlength="1400" required><button class="btn">Enviar</button></form><button class="mini" id="pullRoom">Atualizar sala</button>`;
    const run = async (op, opts) => {
      await api(op, { id, ...opts });
      document.activeElement?.blur();
      await readRoom();
    };
    $("#pullRoom").onclick = () => {
      $("#pullRoom").blur();
      readRoom();
    };
    if ($("#postNote"))
      $("#postNote").onclick = safe(async () => {
        const text = prompt("Aviso do grupo ou convite da sessão ao vivo", r.note);
        if (text !== null) await run("note", { text, rev: r.rev });
      });
    const live = r.note?.match(/https?:[^\s]+\?sala=[0-9a-f]{16}/)?.[0];
    const endpoint = location.href.split(/[?#]/)[0] + "?sala=";
    if (live?.startsWith(endpoint)) {
      const a = document.createElement("a");
      a.className = "mini";
      a.href = live;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Abrir convite da sessão ao vivo";
      node.querySelector("details").before(a);
    }
    if ($("#postNote") && liveInvite()) {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = "Fixar convite da sessão ao vivo";
      b.onclick = safe(() => {
        const url = liveInvite();
        if (url && confirm("Adicionar o convite desta sessão ao mural do grupo?"))
          return run("note", { text: url + "\n" + r.note.replace(live || "", "").trim(), rev: r.rev });
      });
      $("#postNote").after(b);
    }
    for (const x of r.members) {
      const line = document.createElement("div");
      line.className = "linha item";
      line.textContent =
        x.name +
        " · " +
        { admin: "Administrador", gm: "Mestre", player: "Jogador", pending: "Aguardando" }[x.role];
      if (r.role === "admin" && x.role !== "admin")
        for (const [role, txt] of Object.entries({ player: "Jogador", gm: "Mestre", remove: "Remover" })) {
          const b = document.createElement("button");
          b.className = "mini";
          b.textContent = txt;
          b.onclick = safe(() => {
            if (role !== "remove" || confirm("Remover acesso de " + x.name + "?"))
              return run("role", { target: x.id, role });
          });
          line.append(b);
        }
      $("#roster").append(line);
    }
    for (const file of r.files) {
      const b = document.createElement("button");
      b.className = "mini";
      b.textContent = file.name;
      b.onclick = safe(async () => download((await api("file", { id, fileId: file.id })).file, file.name));
      $("#roomFiles").append(b);
      if (file.own || r.role === "admin") {
        const d = document.createElement("button");
        d.className = "mini";
        d.textContent = "Excluir";
        d.onclick = safe(() => {
          if (confirm("Excluir arquivo?")) return run("remove", { fileId: file.id });
        });
        $("#roomFiles").append(d);
      }
    }
    $("#sendFile").onchange = safe(async (ev) => {
      const file = ev.target.files[0];
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) throw Error("Use até 10 MB.");
      const src = await new Promise((ok, bad) => {
        const f = new FileReader();
        f.onload = () => ok(f.result);
        f.onerror = bad;
        f.readAsDataURL(file);
      });
      await run("upload", { file: src, fileName: file.name });
    });
    $("#roomForm").onsubmit = safe((ev) => run("chat", { text: ev.target.elements.message.value }));
    $("#roomLog").scrollTop = $("#roomLog").scrollHeight;
  } catch (err) {
    node.textContent = err.message;
  }
}
setInterval(() => {
  const n = $("#cloudRoom");
  if (
    channel &&
    n &&
    !n.contains(document.activeElement) &&
    !n.querySelector("details[open]") &&
    !n.querySelector("form input")?.value &&
    !document.hidden
  )
    readRoom();
}, 12000);
