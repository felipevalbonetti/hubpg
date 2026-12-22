// As buscas só saem do navegador ao clicar em Buscar. O arquivo escolhido vira uma camada local.
const library = {
  key: "Chave antiga",
  flatkey: "Chaveiro",
  fob: "Chave eletrônica",
  usb: "Pendrive",
  tape: "Fita cassete",
  vinyl: "Vinil",
  cd: "CD",
  letter: "Carta com selo",
  book: "Livro",
  journal: "Diário",
  spread: "Caderno",
  parchment: "Manuscrito",
  instant: "Polaroid",
  folder: "Arquivo",
  open: "Pasta",
  board: "Quadro",
};
const categories = {
  chave: "Skeleton keys",
  chaves: "Skeleton keys",
  livro: "Old books",
  livros: "Old books",
  moeda: "Coins",
  moedas: "Coins",
  pendrive: "USB flash drives",
  vinil: "Vinyl records",
  cd: "Compact discs",
  caderno: "Notebooks",
  envelope: "Envelopes",
  carta: "Envelopes",
  selo: "Wax seals",
  relogio: "Pocket watches",
  bussola: "Compasses",
  camera: "Cameras",
  telefone: "Telephones",
  tesoura: "Scissors",
  mapa: "Old maps",
  espada: "Swords",
  caneta: "Pens",
  dado: "Dice",
  dados: "Dice",
  anel: "Rings (jewellery)",
  lanterna: "Lanterns",
  frasco: "Bottles",
};
const localPath = (k) => "assets/objetos/" + k + ".webp";
export const sourceURL = (ref) =>
  ref.id
    ? "https://commons.wikimedia.org/?curid=" + encodeURIComponent(ref.id)
    : new URL("assets/objetos/creditos.txt", location.href).href;
export function citations(doc, background) {
  return [
    ...new Set(
      [
        background,
        ...doc.items
          .filter((p) => p.ref)
          .map(({ ref }) =>
            [ref.name, ref.artist || "Autoria na fonte", ref.license, sourceURL(ref)].join(" · "),
          ),
      ].filter(Boolean),
    ),
  ].join("\n");
}
function commonsURL(str) {
  const u = new URL(str);
  if (!["https://thumb.wikimedia.org", "https://upload.wikimedia.org"].includes(u.origin)) throw Error();
  u.search = "";
  return u.href;
}
export function objects(panel, insert, current, fantasy) {
  panel.innerHTML = `<summary>Objetos e fotos</summary>
  <form class="objectSearch"><input type="search" maxlength="80" name="query" aria-label="Objeto no Wikimedia Commons" placeholder="Chave, relógio, selo…" required>
  <button class="mini" type="submit">Buscar</button></form>
  <div class="botoes"><button class="mini" data-local>Do HubPG</button><button class="mini" data-more hidden>Ver mais</button></div>
  <small role="status"></small><div class="objectResults"></div>
  <small>Busca online no Wikimedia Commons. Confira a autoria e a licença antes de compartilhar. <a class="fonte-foto" href="assets/objetos/creditos.txt" target="_blank" rel="noopener">Fontes do HubPG ↗</a></small>`;
  const form = panel.querySelector("form"),
    status = panel.querySelector('[role="status"]'),
    results = panel.querySelector(".objectResults"),
    more = panel.querySelector("[data-more]");
  let running, query, next;
  function display(ref, thumb, sources) {
    const btn = document.createElement("button"),
      img = new Image(),
      name = document.createElement("span"),
      box = document.createElement("div");
    btn.type = "button";
    btn.title = "Inserir " + ref.name;
    img.alt = "";
    img.loading = "lazy";
    img.src = thumb;
    name.textContent = ref.name;
    btn.append(img, name);
    box.append(btn);
    if (ref.id) {
      const source = document.createElement("a");
      source.textContent = ref.license + " ↗";
      source.className = "fonte-foto";
      source.href = sourceURL(ref);
      source.target = "_blank";
      source.rel = "noopener";
      box.append(source);
    }
    results.append(box);
    btn.onclick = async () => {
      const d = current();
      btn.disabled = true;
      status.textContent = "Preparando foto…";
      try {
        for (const url of sources) {
          try {
            const res = await fetch(url, { credentials: "omit", signal: AbortSignal.timeout(14000) });
            if (!res.ok || Number(res.headers.get("content-length")) > 18000000) continue;
            const blob = await res.blob();
            if (!panel.isConnected || !btn.isConnected || d !== current()) return;
            await insert(blob, ref, d);
            if (d === current())
              status.textContent = "Foto inserida. Arraste para mover ou use os controles da camada.";
            return;
          } catch {
            /* tenta o próximo tamanho disponível */
          }
        }
        status.textContent = "A foto não abriu. Tente outra ou use as imagens do HubPG.";
      } finally {
        btn.disabled = false;
      }
    };
  }
  function local() {
    running?.abort();
    results.replaceChildren();
    more.hidden = true;
    form.reset();
    status.textContent = "Escolha uma foto para inserir como camada.";
    for (const [k, name] of Object.entries(library)) {
      if (fantasy() && !["key", "book", "letter", "parchment"].includes(k)) continue;
      display({ name, license: k + ".webp" }, localPath(k), [localPath(k)]);
    }
  }
  async function search(append) {
    running?.abort();
    running = new AbortController();
    const signal = running.signal;
    if (!append) {
      query = form.elements.query.value.trim();
      next = null;
    }
    if (!query) return;
    const key = query
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const category = Object.hasOwn(categories, key) ? categories[key] : null;
    status.textContent = "Buscando fotos de " + query + "…";
    more.hidden = true;
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      origin: "*",
      prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata",
      iiextmetadatafilter: "LicenseShortName|Artist",
      iiurlwidth: 500,
      ...(category
        ? { generator: "categorymembers", gcmtype: "file", gcmtitle: "Category:" + category, gcmlimit: 24 }
        : { generator: "search", gsrsearch: "filetype:bitmap " + query, gsrnamespace: 6, gsrlimit: 20 }),
      ...next,
    });
    try {
      const res = await fetch("https://commons.wikimedia.org/w/api.php?" + params, {
        credentials: "omit",
        signal: AbortSignal.any([signal, AbortSignal.timeout(16000)]),
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      if (signal.aborted || !panel.isConnected) return;
      if (data.error) throw Error();
      if (!append) results.replaceChildren();
      for (const page of Object.values(data.query?.pages || {}).sort((a, b) => a.index - b.index)) {
        const info = page.imageinfo?.[0],
          license = info?.extmetadata?.LicenseShortName?.value;
        if (
          !info?.thumburl ||
          !/^image\/(jpeg|png|webp)$/.test(info.mime) ||
          !/^(CC0|Public domain|CC BY(-SA)? [1-4]\.0)$/i.test(license)
        )
          continue;
        const thumb = commonsURL(info.thumburl);
        const sources = [];
        if (info.size <= 18000000 && info.width * info.height < 24000000) sources.push(commonsURL(info.url));
        if (info.width > 500) sources.push(thumb.replace("/500px-", "/1280px-"));
        sources.push(thumb);
        const artist = String(info.extmetadata.Artist?.value || "")
          .replace(/<[^>]*>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 180);
        display({ name: page.title.slice(5), id: page.pageid, license, artist }, thumb, sources);
      }
      next = data.continue;
      more.hidden = !next;
      status.textContent = results.children.length
        ? results.children.length + " imagens para “" + query + "”. Escolha uma para inserir."
        : "Sem resultados compatíveis. Tente outro termo ou use inglês.";
      if (!append) results.scrollTop = 0;
    } catch {
      if (signal.aborted) return;
      if (!append) local();
      status.textContent =
        "Busca indisponível. " + (append ? "Tente novamente." : "Mostrando as fotos do HubPG.");
      more.hidden = !append;
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    search(false);
  };
  more.onclick = () => search(true);
  panel.querySelector("[data-local]").onclick = local;
  panel.ontoggle = () => {
    if (panel.open && !results.children.length) local();
  };
  return () => {
    if (panel.open) local();
    else results.replaceChildren();
  };
}
