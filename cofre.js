// O índice permite listar e limitar cópias sem carregar fotos e vídeos na memória.
(() => {
  let opening;
  function db() {
    return (opening ??= new Promise((ok, bad) => {
      const r = indexedDB.open("hubpg-historico", 2);
      r.onupgradeneeded = () => {
        const s = r.result.objectStoreNames.contains("copias")
          ? r.transaction.objectStore("copias")
          : r.result.createObjectStore("copias", { keyPath: "seq", autoIncrement: true });
        s.createIndex("porTipo", ["key", "type"]);
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => bad(r.error);
    }));
  }
  async function tx(fn, mode = "readwrite") {
    const b = await db();
    return new Promise((ok, bad) => {
      const t = b.transaction("copias", mode),
        r = fn(t.objectStore("copias"));
      t.oncomplete = () => ok(r?.result);
      t.onabort = () => bad(t.error);
    });
  }
  const recent = new Map();
  async function keep(key, data, type = "Versão") {
    if (!data) return;
    const now = Date.now();
    if (type === "Versão" && now - (recent.get(key) || 0) < 20000) return;
    recent.set(key, now);
    let copy = structuredClone(data);
    if (key.startsWith("ficha/") && !copy.retratosHD) copy = await HubPGRetratos.pack(copy);
    await tx((s) => {
      s.add({ key, data: copy, type, at: now });
      const r = s.index("porTipo").openKeyCursor(IDBKeyRange.only([key, type]), "prev");
      let count = 0;
      r.onsuccess = () => {
        const c = r.result;
        if (!c) return;
        if (++count > 20) s.delete(c.primaryKey);
        c.continue();
      };
    });
  }
  async function list() {
    const entries = [];
    await tx((s) => {
      const r = s.openCursor(null, "prev");
      r.onsuccess = () => {
        const c = r.result;
        if (!c) return;
        const { data, key, type, at, seq } = c.value;
        entries.push({ key, type, at, seq, name: data?.ident?.nome || data?.title || data?.titulo || key });
        c.continue();
      };
    }, "readonly");
    return entries;
  }
  window.cofre = {
    keep,
    list,
    read: (id) => tx((s) => s.get(id), "readonly"),
    remove: (id) => tx((s) => s.delete(id)),
  };
})();
