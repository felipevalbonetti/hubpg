import { $, area, notice, get, put, remove, uid, escape as e, sysOptions, systems, form } from "./base.js?v=17";
const server = "https://biblioteca-hubpg.eternalflag256.chatgpt.site";
const models = [
  {
    id: "guia",
    title: "Primeiros passos no HubPG",
    system: "livre",
    txt: true,
    path: "assets/guia-da-mesa.txt",
  },
  {
    id: "jojo",
    title: "Ficha de personagem e Stand",
    system: "jojo",
    txt: false,
    path: "assets/jojo-modelo.pdf?v=oficina10",
  },
];
let currentUrl, controller;
export function clearBook() {
  controller?.abort();
  controller = null;
  closeReader();
}
function closeReader() {
  if (currentUrl) URL.revokeObjectURL(currentUrl);
  currentUrl = null;
  $("#reader")?.replaceChildren();
}
export async function library() {
  const books = (await get("livros")) || [];
  const prefs = (await get("leitura-publica")) || {};
  if (location.hash !== "#livros") return;
  controller = new AbortController();
  const { signal } = controller;
  area.innerHTML = `<article class="arte"><h2>Biblioteca da comunidade</h2><p>Qualquer visitante pode ler os documentos públicos. As suas anotações, páginas marcadas e estrelas ficam só neste navegador.</p><div class="botoes"><button class="btn" id="addLocal">Adicionar documento</button><a class="mini" href="${server}" target="_blank" rel="noopener">Gerenciar publicações</a><a class="mini" href="#documentos">Criar documento</a></div></article>
 <article id="importBox" hidden><h3>Adicionar à biblioteca</h3>
 <form id="addbook"><div class="campos"><label>Sistema<select name="system">${sysOptions()}</select></label><label>Título<input maxlength="110" name="title" placeholder="Nome do arquivo"></label><label>PDF ou TXT<input type="file" required name="file" accept=".pdf,.txt"></label></div>
 <label>Visibilidade<select name="scope"><option value="public">Público · para todos</option><option value="private">Privado · neste navegador</option></select></label>
 <p id="scopeHint"></p><button class="btn" id="saveBook">Guardar documento</button></form></article>
 <article><div class="linha"><h2>Estante</h2><button class="mini" id="syncBooks">Atualizar</button></div>
 <div class="botoes"><select id="scope" aria-label="Estante"><option value="">Tudo</option><option value="pub">Públicos</option><option value="local">Meus arquivos locais</option></select><select id="filter" aria-label="Filtrar por sistema"><option value="">Todos os sistemas</option>${sysOptions()}</select><input type="search" id="query" placeholder="Buscar título ou anotação"><label class="botoes"><input type="checkbox" id="fav"> Só favoritos</label></div>
 <p id="serverStatus" role="status"></p><div id="books"></div></article><div id="reader"></div>`;
  let remote = [],
    popup,
    pending,
    loaded = false,
    seq = 0;
  const formEl = $("#addbook");
  $("#addLocal").onclick = () => {
    $("#importBox").hidden = !$("#importBox").hidden;
    if (!$("#importBox").hidden) $("#importBox").scrollIntoView({ block: "nearest" });
  };
  formEl.elements.scope.onchange = () => {
    const pub = formEl.elements.scope.value === "public";
    $("#scopeHint").textContent = pub
      ? "Até 20 MB. Entre com ChatGPT na janela da biblioteca e confirme a publicação. Somente publique materiais que pode compartilhar. Qualquer pessoa poderá baixar uma cópia."
      : "O arquivo ficará neste navegador até você decidir publicá-lo.";
    $("#saveBook").textContent = pub ? "Continuar para publicar" : "Guardar documento";
  };
  formEl.elements.scope.onchange();
  function launch(b, file) {
    pending = b ? { doc: b, file } : null;
    popup = window.open(server, "_blank");
    if (!popup) notice("Permita a janela da biblioteca ou abra Gerenciar publicações.");
  }
  window.addEventListener(
    "message",
    async (ev) => {
      if (ev.origin !== server || !popup || ev.source !== popup) return;
      const v = ev.data?.library;
      if (v === "ready" && pending) {
        const { doc, file } = pending;
        pending = null;
        const blob = file || (await get(doc.id));
        if (blob)
          ev.source.postMessage(
            { documento: { title: doc.title, system: doc.system, txt: doc.txt, id: doc.id, file: blob } },
            server,
          );
      } else if (v?.id) {
        const local = books.find((x) => x.id === v.local || x.remote === v.id);
        if (local) {
          local.remote = v.deleted ? null : v.id;
          await put("livros", books);
        }
        notice(
          v.deleted
            ? "Publicação removida."
            : v.public
              ? "Documento público."
              : "Documento privado na conta do autor.",
        );
        refresh();
      }
    },
    { signal },
  );
  form("#addbook", async (v, f) => {
    if (!/\.(pdf|txt)$/i.test(v.file.name) || !v.file.size) return notice("Selecione um PDF ou TXT válido.");
    const pub = v.scope === "public";
    if (pub && v.file.size > 20 * 1024 * 1024) return notice("O limite público é de 20 MB.");
    const book = {
      id: uid(),
      system: v.system,
      title: v.title.trim() || v.file.name,
      txt: /\.txt$/i.test(v.file.name),
      fav: false,
      page: 1,
      note: "",
    };
    const blob = v.file.slice(0, v.file.size, book.txt ? "text/plain" : "application/pdf");
    if (pub) launch(book, blob);
    await put(book.id, blob);
    books.push(book);
    await put("livros", books);
    f.reset();
    f.elements.scope.onchange();
    $("#filter").value = $("#query").value = $("#scope").value = "";
    $("#fav").checked = false;
    $("#importBox").hidden = true;
    draw();
    notice(
      pub
        ? "Cópia local salva. Confirme o envio na janela da biblioteca."
        : "Cópia privada salva neste navegador.",
    );
  });
  function persist(b) {
    return b.public ? put("leitura-publica", prefs) : put("livros", books);
  }
  function draw() {
    if (loaded)
      $("#serverStatus").textContent =
        remote.length + models.length + " documentos públicos · " + books.length + " locais";
    const list = $("#books");
    list.replaceChildren();
    const shared = [...models, ...remote].map((x) => {
      const p = (prefs[x.id] ??= { fav: false, page: 1, note: "" });
      return Object.assign(p, x, { public: true });
    });
    for (const b of [...books, ...shared]) {
      if (
        ($("#scope").value && $("#scope").value !== (b.public ? "pub" : "local")) ||
        ($("#fav").checked && !b.fav) ||
        ($("#filter").value && $("#filter").value !== b.system) ||
        !(b.title + " " + b.note).toLocaleLowerCase().includes($("#query").value.toLocaleLowerCase())
      )
        continue;
      const published = b.remote && remote.some((x) => x.id === b.remote);
      const row = document.createElement("div");
      row.className = "linha item";
      const status = b.public
        ? "Público"
        : published
          ? "Cópia local · também publicado"
          : b.remote && !loaded
            ? "Cópia local · conferir publicação"
            : "Privado · local";
      row.innerHTML =
        "<div><strong>" +
        e(b.title) +
        "</strong><p>" +
        e(systems[b.system]?.nome || "Geral") +
        " · " +
        (b.txt ? "TXT" : "PDF") +
        " · " +
        status +
        "</p></div>";
      function btn(s, act) {
        let x = document.createElement("button");
        x.className = "mini";
        x.textContent = s;
        x.onclick = act;
        row.append(x);
      }
      btn("Ler", () => read(b));
      btn(b.fav ? "★ Favorito" : "☆ Favoritar", () => {
        b.fav = !b.fav;
        persist(b);
        draw();
      });
      if (!b.public) {
        if (b.remote) btn(published ? "Tornar privado…" : "Gerenciar visibilidade…", () => launch());
        if (!published && !b.remote)
          btn("Publicar…", () => {
            if (
              confirm(
                "Abrir o arquivo na biblioteca para publicar? Após a confirmação na sua conta, todos poderão ler e baixar.",
              )
            )
              launch(b);
          });
        btn("Excluir cópia local", async () => {
          if (
            !confirm(
              "Apagar a cópia e as anotações deste navegador? A publicação online, se existir, continuará disponível.",
            )
          )
            return;
          await cofre.keep("livros/"+b.id,{item:b, original:await get(b.id),title:b.title},"Lixeira")
          closeReader();
          books.splice(books.indexOf(b), 1);
          await put("livros", books);
          await remove(b.id);
          draw();
        });
      }
      list.append(row);
    }
    if (!list.children.length) list.textContent = "Nenhum documento encontrado.";
  }
  async function read(b) {
    const n = ++seq;
    closeReader();
    try {
      let blob;
      if (b.public) {
        const res = await fetch(b.path || server + "/livros/" + encodeURIComponent(b.id), {
          cache: "no-store",
          signal,
          credentials: "omit",
        });
        if (!res.ok) throw Error();
        blob = new Blob([await res.arrayBuffer()], { type: b.txt ? "text/plain" : "application/pdf" });
      } else blob = await get(b.id);
      if (signal.aborted || n !== seq) return;
      currentUrl = URL.createObjectURL(blob);
      window.hubInterface?.("bookOpen");
      const target = $("#reader");
      target.innerHTML = `<article><div class="linha"><h2>${e(b.title)}</h2><button class="mini" id="closeBook">Fechar</button></div><div class="botoes"><label id="mark">Marcador de página<input id="page" type="number" min="1" value="${b.page}"></label><button class="mini" id="go">Ir para página</button><a target="_blank" rel="noopener" class="mini" href="${currentUrl}">Abrir em outra aba</a></div><label>Anotações privadas<textarea id="annotation">${e(b.note)}</textarea></label><div id="book"></div></article>`;
      $("#closeBook").onclick = () => {
        window.hubInterface?.("bookClose");
        closeReader();
      };
      $("#annotation").oninput = (ev) => {
        b.note = ev.target.value;
        persist(b);
      };
      function go() {
        b.page = Math.max(1, Math.floor(+$("#page").value));
        persist(b);
        $("#book").innerHTML =
          '<iframe title="Documento" src="' + currentUrl + "#page=" + b.page + '"></iframe>';
      }
      if (b.txt) {
        $("#mark").hidden = $("#go").hidden = true;
        const pre = document.createElement("pre");
        $("#book").append(pre);
        pre.textContent = await blob.text();
      } else {
        $("#go").onclick = () => {
          window.hubInterface?.("bookFlip2");
          go();
        };
        go();
      }
      target.scrollIntoView();
    } catch {
      if (!signal.aborted) notice("O documento foi retirado ou não pôde ser lido. Atualize a estante.");
    }
  }
  async function refresh() {
    $("#serverStatus").textContent = "Atualizando catálogo…";
    try {
      const res = await fetch(server + "/livros", { cache: "no-store", credentials: "omit", signal });
      if (!res.ok) throw Error();
      remote = (await res.json()).books.filter((b) => b.public);
      loaded = true;
      if (signal.aborted) return;
    } catch {
      if (signal.aborted) return;
      loaded = false;
      $("#serverStatus").textContent =
        "Acervo online indisponível. Abra Gerenciar publicações para consultar a biblioteca diretamente.";
    }
    draw();
  }
  $("#filter").onchange = $("#scope").onchange = $("#fav").onchange = $("#query").oninput = draw;
  $("#syncBooks").onclick = refresh;
  window.addEventListener("focus", refresh, { signal });
  draw();
  refresh();
}
