// A lista de fichas guarda apenas a miniatura. A imagem maior fica no IndexedDB.
(function () {
  "use strict";
  const keys = ["foto", "fotoStand"];
  const dataImage = /^data:image\/(?:jpeg|jpg|png|webp);base64,/i;
  let opening;
  function database() {
    if (!opening)
      opening = new Promise((resolve, reject) => {
        const r = indexedDB.open("hubpg-retratos", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("imagens");
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
    return opening;
  }
  async function access(write, fn) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("imagens", write ? "readwrite" : "readonly");
      const result = fn(tx.objectStore("imagens"));
      tx.oncomplete = () => resolve(result?.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  async function source(f, key) {
    if (!dataImage.test(f[key])) return "";
    const thumb = f[key];
    const record = await access(false, (s) => s.get([f.id, key])).catch(() => null);
    return record?.thumb === thumb ? record.src : thumb;
  }
  function save(id, key, thumb, src) {
    return access(true, (s) => s.put({ thumb, src }, [id, key]));
  }
  function remove(id, key) {
    return access(true, (s) => {
      for (const k of key ? [key] : keys) s.delete([id, k]);
    }).catch(() => {});
  }
  function encode(img, max, quality) {
    const ratio = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(img.width * ratio));
    c.height = Math.max(1, Math.round(img.height * ratio));
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/webp", quality);
  }
  async function upload(f, key, file) {
    const img = await createImageBitmap(file);
    try {
      const thumb = encode(img, 420, 0.9);
      const src = encode(img, 2560, 0.97);
      await save(f.id, key, thumb, src);
      f[key] = thumb;
    } finally {
      img.close();
    }
  }
  async function pack(f) {
    if (f.sistema !== "jojo") return f;
    const copy = structuredClone(f);
    const hd = {};
    for (const key of keys) {
      const src = await source(copy, key);
      if (src && src !== copy[key]) hd[key] = src;
    }
    return { ...copy, retratosHD: hd };
  }
  async function unpack(f) {
    if (f.sistema === "jojo" && f.retratosHD) {
      for (const key of keys) {
        const src = f.retratosHD[key];
        if (typeof src === "string" && dataImage.test(src) && dataImage.test(f[key]))
          await save(f.id, key, f[key], src);
      }
    }
    delete f.retratosHD;
  }
  window.HubPGRetratos = { upload, source, pack, unpack, remove };
})();
