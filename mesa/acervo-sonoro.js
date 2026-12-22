// Pesquisa explícita, sem credenciais. Os áudios salvos levam a fonte para a coleção local.
const keywords = {
  chuva: "rain",
  trovao: "thunder",
  raios: "lightning",
  vento: "wind",
  fogo: "fire",
  floresta: "forest",
  lobo: "wolf",
  lobos: "wolves",
  mar: "ocean",
  praia: "waves",
  sino: "bell",
  corvo: "raven",
  passos: "footsteps",
  espada: "sword",
  cavalos: "horses",
  porta: "door",
  trem: "train",
  grito: "scream",
  explosao: "explosion",
  sirene: "siren",
  tempestade: "thunderstorm",
  agua: "water",
  relogio: "clock",
  cidade: "city",
};
const limit = 40 * 1024 * 1024;
const urlFor = (id) => "https://commons.wikimedia.org/?curid=" + encodeURIComponent(id);
export function reference(info) {
  const a = document.createElement("a");
  a.href = urlFor(info.id);
  a.rel = "noopener";
  a.target = "_blank";
  a.textContent = info.license + " · Autoria e fonte";
  return a;
}
export function online(panel, save) {
  const form = panel.querySelector("form"),
    list = panel.querySelector(".sounds-list"),
    status = panel.querySelector("[role=status]");
  const more = panel.querySelector("[data-more]");
  let controller, next, term, preview;
  function stop() {
    preview?.pause();
  }
  function cancel() {
    controller?.abort();
    stop();
  }
  function show(page) {
    const info = page.imageinfo?.[0];
    const license = info?.extmetadata?.LicenseShortName?.value;
    if (
      !info?.url ||
      !info.mime?.startsWith("audio/") ||
      !info.size ||
      info.size > limit ||
      !/^(CC0|Public domain|CC BY(-SA)? [1-4]\.0)$/i.test(license)
    )
      return;
    const url = new URL(info.url);
    if (url.origin !== "https://upload.wikimedia.org") return;
    url.search = "";
    const name = page.title.slice(5);
    const ref = { id: page.pageid, license };
    const row = document.createElement("div");
    row.className = "linha item";
    const title = document.createElement("strong"),
      label = document.createElement("div"),
      player = document.createElement("audio"),
      button = document.createElement("button");
    title.textContent = name;
    label.append(title, document.createElement("br"), reference(ref));
    player.controls = true;
    player.preload = "none";
    player.src = url.href;
    player.onplay = () => {
      if (preview !== player) stop();
      preview = player;
    };
    player.onerror = () => {
      if (panel.isConnected) status.textContent = "A prévia não abriu neste navegador. Tente outra faixa.";
    };
    button.className = "mini";
    button.textContent = "Salvar em Meus sons";
    button.onclick = async () => {
      button.disabled = true;
      try {
        const res = await fetch(url, { credentials: "omit" });
        if (!res.ok) throw Error();
        const blob = await res.blob();
        if (!blob.size || blob.size > limit || !panel.isConnected) throw Error();
        await save({ file: new File([blob], name, { type: info.mime }), ref });
        button.textContent = "Salvo";
      } catch {
        button.disabled = false;
        status.textContent = "Não foi possível salvar este áudio. Confira a rede e o espaço disponível.";
      }
    };
    row.append(label, player, button);
    list.append(row);
  }
  async function search(append) {
    cancel();
    const input = form.elements.term.value.trim();
    if (!input) return;
    if (!append) {
      list.replaceChildren();
      const normalized = input
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      term = keywords[normalized] || input;
      next = null;
    }
    status.textContent = "Pesquisando no Wikimedia Commons…";
    more.hidden = true;
    controller = new AbortController();
    const signal = controller.signal;
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: "filetype:audio " + term,
      gsrnamespace: 6,
      gsrlimit: 20,
      prop: "imageinfo",
      iiprop: "url|mime|size|extmetadata",
      iiextmetadatafilter: "LicenseShortName",
      format: "json",
      origin: "*",
      ...next,
    });
    try {
      const res = await fetch("https://commons.wikimedia.org/w/api.php?" + params, {
        credentials: "omit",
        signal,
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      if (data.error) throw Error();
      if (signal.aborted) return;
      Object.values(data.query?.pages || {})
        .sort((a, b) => a.index - b.index)
        .forEach(show);
      next = data.continue;
      more.hidden = !next;
      status.textContent = list.children.length
        ? list.children.length + " sons para “" + term + "”. Confira a licença antes de compartilhar."
        : "Nenhum som compatível. Tente outro termo ou busque em inglês.";
    } catch {
      if (!signal.aborted)
        status.textContent = "Busca indisponível no momento. A galeria do HubPG continua disponível.";
    }
  }
  form.onsubmit = (ev) => {
    ev.preventDefault();
    search(false);
  };
  more.onclick = () => search(true);
  panel.ontoggle = () => {
    if (!panel.open) stop();
  };
  return { cancel, stop };
}
