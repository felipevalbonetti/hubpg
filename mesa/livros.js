import {
  $,
  area,
  notice,
  get,
  put,
  remove,
  uid,
  escape as e,
  sysOptions,
  systems,
  form,
  download,
} from "./base.js";
let url;
export function clearBook() {
  if (url) URL.revokeObjectURL(url);
  url = null;
}
export async function library() {
  let books = (await get("livros")) || [];
  if (location.hash !== "#livros") return;
  area.innerHTML = `<article><h2>Adicionar à estante</h2><p>Guarde seus PDFs e textos autorizados neste navegador. Eles ficam fora da sala. Limpar os dados do site remove os arquivos.</p>
 <form id="addbook"><div class="campos"><label>Sistema<select name="system">${sysOptions()}</select></label><label>Título<input name="title" placeholder="Nome do arquivo"></label><label>PDF ou TXT<input type="file" required name="file" accept=".pdf,.txt"></label></div><button class="btn">Guardar documento</button></form></article>
 <article><div class="linha"><h2>Meus livros</h2><label class="botoes"><input type="checkbox" id="fav"> Só favoritos</label></div><div class="botoes"><select id="filter" aria-label="Filtrar por sistema"><option value="">Todos os sistemas</option>${sysOptions()}</select><input type="search" id="query" placeholder="Buscar título ou anotação"></div><div id="books"></div></article><div id="reader"></div>`;
  form("#addbook", async (v, f) => {
    if (!/\.(pdf|txt)$/i.test(v.file.name)) return notice("Selecione um PDF ou TXT.");
    const book = {
      id: uid(),
      system: v.system,
      title: v.title || v.file.name,
      txt: /\.txt$/i.test(v.file.name),
      fav: false,
      page: 1,
      note: "",
    };
    await put(book.id, v.file.slice(0, v.file.size, book.txt ? "text/plain" : "application/pdf"));
    books.push(book);
    await put("livros", books);
    f.reset();
    $("#filter").value = $("#query").value = "";
    $("#fav").checked = false;
    draw();
  });
  function draw() {
    const list = $("#books");
    list.replaceChildren();
    for (const b of books) {
      if (
        ($("#fav").checked && !b.fav) ||
        ($("#filter").value && $("#filter").value !== b.system) ||
        !(b.title + " " + b.note).toLowerCase().includes($("#query").value.toLowerCase())
      )
        continue;
      const row = document.createElement("div");
      row.className = "linha item";
      row.innerHTML =
        "<div><strong>" + e(b.title) + "</strong><p>" + e(systems[b.system].nome) + "</p></div>";
      function btn(s, act) {
        let x = document.createElement("button");
        x.className = "mini";
        x.textContent = s;
        x.onclick = act;
        row.append(x);
      }
      btn(b.fav ? "★ Favorito" : "☆ Favoritar", () => {
        b.fav = !b.fav;
        put("livros", books);
        draw();
      });
      btn("Ler", async () => {
        clearBook();
        const f = await get(b.id);
        url = URL.createObjectURL(f);
        const target = $("#reader");
        target.innerHTML = `<article><h2>${e(b.title)}</h2><div class="botoes"><label>Marcador de página <input id="page" type="number" min="1" value="${b.page}"></label><button class="mini" id="go">Ir para página</button><a target="_blank" rel="noopener" class="mini" href="${url}">Abrir em outra aba</a></div><label>Anotações<textarea id="annotation">${e(b.note)}</textarea></label><div id="book"></div></article>`;
        $("#annotation").oninput = (ev) => {
          b.note = ev.target.value;
          put("livros", books);
        };
        function go() {
          b.page = Math.max(1, Math.floor(+$("#page").value));
          put("livros", books);
          $("#book").innerHTML = '<iframe title="Documento" src="' + url + "#page=" + b.page + '"></iframe>';
        }
        if (b.txt) {
          $("#reader .botoes").hidden = true;
          const pre = document.createElement("pre");
          pre.textContent = await f.text();
          $("#book").append(pre);
        } else {
          $("#go").onclick = go;
          go();
        }
        target.scrollIntoView();
      });
      btn("Excluir", async () => {
        if (!confirm("Remover o documento e suas anotações deste navegador?")) return;
        clearBook();
        $("#reader").replaceChildren();
        books = books.filter((x) => x !== b);
        await put("livros", books);
        await remove(b.id);
        draw();
      });
      list.append(row);
    }
    if (!list.children.length) list.textContent = "Nenhum documento encontrado.";
  }
  $("#fav").onchange = $("#filter").onchange = $("#query").oninput = draw;
  draw();
}
