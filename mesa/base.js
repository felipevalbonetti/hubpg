export const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
export const escape = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
export const uid = () => crypto.randomUUID();
export const systems = HubPGSistemas.SISTEMAS;
export const options = (values, current) =>
  Object.entries(values)
    .map(
      ([v, label]) =>
        '<option value="' +
        escape(v) +
        '" ' +
        (v === current ? "selected" : "") +
        ">" +
        escape(label) +
        "</option>",
    )
    .join("");
export const sysOptions = (v) =>
  options(Object.fromEntries(Object.values(systems).map((x) => [x.id, x.nome])), v);
let timer;
export function notice(msg) {
  const n = $("#aviso");
  n.textContent = msg;
  n.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (n.hidden = true), 4800);
}
export function sheets() {
  try {
    return JSON.parse(localStorage.getItem("hubpg-fichas") || "[]");
  } catch {
    return [];
  }
}
export function sheetOptions() {
  return (
    '<option value="">Escolha uma ficha</option>' +
    options(
      Object.fromEntries(
        sheets().map((f) => [f.id, (f.ident.nome || "Sem nome") + " · " + (systems[f.sistema]?.nome || "")]),
      ),
    )
  );
}
export function download(url, name) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}
export function load(url) {
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = url;
    s.onload = ok;
    s.onerror = () => {
      s.remove();
      fail(Error("Serviço indisponível"));
    };
    document.head.append(s);
  });
}
const banco = new Promise((resolve, reject) => {
  const r = indexedDB.open("hubpg-oficina", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("dados");
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});
async function access(fn, mode) {
  const db = await banco;
  return new Promise((ok, fail) => {
    const t = db.transaction("dados", mode),
      r = fn(t.objectStore("dados"));
    t.oncomplete = () => ok(r.result);
    t.onabort = () => fail(t.error);
    // Inicie a confirmação antes que uma navegação encerre esta página.
    if (mode === "readwrite") t.commit?.();
  });
}
export const keys = () => access((s) => s.getAllKeys(), "readonly");
export const get = (k) => access((s) => s.get(k), "readonly");
export const put = (k, v) =>
  access((s) => s.put(v, k), "readwrite").catch((e) => {
    notice("Não foi possível salvar no navegador. Verifique o espaço disponível.");
    throw e;
  });
export const remove = (k) => access((s) => s.delete(k), "readwrite");
export async function bitmap(file, max = 1200) {
  if (!file || !/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 18e6)
    throw Error("Use PNG, JPEG, GIF ou WebP de até 18 MB.");
  const im = await createImageBitmap(file);
  const c = document.createElement("canvas"),
    r = Math.min(1, max / Math.max(im.width, im.height));
  c.width = im.width * r;
  c.height = im.height * r;
  c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
  im.close();
  return c;
}
export function image(src) {
  return new Promise((ok, fail) => {
    let im = new Image();
    im.onload = () => ok(im);
    im.onerror = fail;
    im.src = src;
  });
}
export function form(id, action) {
  $(id).onsubmit = (ev) => {
    ev.preventDefault();
    action(Object.fromEntries(new FormData(ev.target)), ev.target);
  };
}
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const readFile = '<input type="file" accept="image/png,image/jpeg,image/webp,image/gif">';
export const area = $("#area");
const query = new URLSearchParams(location.search);
export const suffix = query.get("campanha") ? "/" + query.get("campanha").slice(0, 140) : "";
const initial = query.get("sistema");
export const data = (await get("sessao" + suffix)) || {
  title: (query.get("titulo") || "Minha campanha").slice(0, 64),
  system: Object.hasOwn(systems, initial) ? initial : "dnd5e",
  round: 1,
  focus: "",
  actors: [],
  tension: 0,
  torch: 0,
  notes: [],
  log: [],
  cards: [],
  clues: [],
  lines: [],
  tools: {},
  secrets: [],
  sessions: [],
};
window.addEventListener("hub-import", ({ detail: { key, value } }) => {
  if (key !== "sessao" + suffix || !value) return;
  const records = data.registros || [];
  records.splice(0, records.length, ...(value.registros || []));
  for (const k of Object.keys(data)) delete data[k];
  Object.assign(data, value, { registros: records });
  window.dispatchEvent(new Event("mesa-refresh"));
});
export const save = () => put("sessao" + suffix, data);
export function textDialog(title, text) {
  const d = document.createElement("dialog");
  d.innerHTML =
    "<h2>" +
    escape(title) +
    "</h2><pre>" +
    escape(text) +
    '</pre><form method="dialog"><button class="mini">Fechar</button></form>';
  document.body.append(d);
  d.onclose = () => d.remove();
  d.showModal();
}
