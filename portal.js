// Cabeçalho e rolagem compartilhados entre as páginas.
(function () {
  "use strict";
  window.HubPGExcluirFicha = function (ficha) {
    const nome = ficha.ident?.nome || "Sem nome";
    if (!confirm('Excluir a ficha de “' + nome + '” deste navegador? Esta ação não pode ser desfeita.')) return false;
    try {
      const chave = "hubpg-fichas";
      const lista = JSON.parse(localStorage.getItem(chave) || "[]");
      const atual = lista.find(f => f.id === ficha.id);
      if (atual && atual.atualizado !== ficha.atualizado) {
        alert("Esta ficha mudou em outra aba. Recarregue a página para conferir a versão atual.");
        return false;
      }
      localStorage.setItem(chave, JSON.stringify(lista.filter(f => f.id !== ficha.id)));
      return true;
    } catch {
      alert("Não foi possível excluir a ficha neste navegador.");
      return false;
    }
  };

  const topo = document.querySelector(".portal");
  const icones = {
    inicio: '<path d="m3 10 9-8 9 8v10a1 1 0 0 1-1 1h-5v-8H9v8H4a1 1 0 0 1-1-1z"/>',
    fichas: '<path d="M6 3h9l5 5v12a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M14 3v6h6M8 13h8m-8 4h5"/>',
    campanhas: '<path d="M12 6q-5-3.5-10-2v15q5-1.5 10 2 5-3.5 10-2V4q-5-1.5-10 2v15"/>',
    dados: '<rect x="3" y="3" width="14" height="14" rx="3"/><path d="M7 7h.1M13 13h.1M10 10h.1" stroke-width="2.8"/><path d="M8 21h10a3 3 0 0 0 3-3V8"/>',
    mais: '<path d="M5 12h14M12 5v14"/>',
    fechar: '<path d="m5 5 14 14M5 19 19 5"/>',
    buscar: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    espada: '<path d="M7 14 17 4l4-1-1 4L10 17M4 12l8 8M7.5 16.5 3 21m-1-2 3 3"/>'
  };
  function icon(nome) {
    return '<svg class="ico" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">' + icones[nome] + '</svg>';
  }
  topo.innerHTML = `<div class="limite barra-topo">
    <a class="logo" href="index.html"><img src="assets/d20.svg" width="36" height="40" alt=""><span>Hub<b>PG</b></span></a>
    <nav aria-label="Principal">
      <a data-pagina="inicio" href="index.html">${icon("inicio")}Início</a>
      <a data-pagina="fichas" href="index.html#/fichas">${icon("fichas")}Minhas fichas</a>
      <a data-pagina="campanhas" href="index.html#/campanhas">${icon("campanhas")}Campanhas</a>
    </nav>
    <button class="btn rolar" type="button" data-abrir="dados">${icon("dados")}Rolar dados</button>
  </div>`;
  function marcar() {
    const pagina = document.body.dataset.pagina || (location.hash === "#/fichas" ? "fichas" : location.hash ? "campanhas" : "inicio");
    topo.querySelectorAll("nav a").forEach(a => {
      if (a.dataset.pagina === pagina) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }
  marcar();
  window.addEventListener("hashchange", marcar);
  const dialog = document.createElement("dialog");
  dialog.id = "dados";
  dialog.setAttribute("aria-labelledby", "titulo-dados");
  dialog.innerHTML = `<div class="linha-topo"><h2 id="titulo-dados">Rolar dados</h2>
    <button class="fechar" type="button" aria-label="Fechar" data-icone="fechar"></button></div>
    <div class="bandeja"><canvas width="960" height="416" aria-hidden="true"></canvas></div>
    <form>
      <div class="tipo-dado">${[4,6,8,10,12,20,100].map(n => '<label><input type="radio" name="faces" value="'+n+'" '+(n===20?'checked':'')+'><span>d'+n+'</span></label>').join("")}</div>
      <div class="linha-dados"><label>Quantidade<input name="quantidade" type="number" value="1" min="1" max="100" required></label>
        <label>Modificador<input name="modificador" type="number" value="0" min="-999" max="999" required></label></div>
      <label class="animacao"><input name="animacao" type="checkbox"> Animar rolagem</label>
      <button class="btn" type="submit">Rolar</button>
      <output aria-live="polite"></output>
    </form>`;
  document.body.appendChild(dialog);
  const animar = window.HubPGDados3D ? HubPGDados3D(dialog.querySelector("canvas")) : () => {};

  const saida = dialog.querySelector("output");
  const formDados = dialog.querySelector("form");
  const movimento = formDados.elements.animacao;
  movimento.checked = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const opcao = localStorage.getItem("hubpg-animacao");
    if (opcao !== null) movimento.checked = opcao === "sim";
  } catch { /* Preferência válida só nesta página. */ }
  movimento.addEventListener("change", () => {
    try { localStorage.setItem("hubpg-animacao", movimento.checked ? "sim" : "nao"); } catch {}
  });
  function previa() {
    const faces = Number(formDados.elements.faces.value);
    animar(faces,[faces],false);
    saida.textContent = faces === 100 ? "Dourado indica dezenas e azul, unidades. Dois zeros valem 100." : "";
  }
  previa();
  formDados.addEventListener("input", previa);
  formDados.addEventListener("submit", event => {
    event.preventDefault();
    const form = new FormData(event.target);
    const n = Number(form.get("quantidade")), faces = Number(form.get("faces")), mod = Number(form.get("modificador"));
    const resultados = Array.from({length:n}, () => Math.floor(Math.random() * faces) + 1);
    const total = resultados.reduce((t,x) => t+x, mod);
    const bonus = mod ? (mod < 0 ? " − " : " + ") + Math.abs(mod) : "";
    const valor = document.createElement("strong");
    valor.textContent = total;
    const limite = faces === 100 ? 3 : 6;
    const mostrar = () => {
      saida.replaceChildren(valor, n + "d" + faces + bonus + " · " + resultados.join(" + ") + bonus);
      if (n > limite) {
        const nota = document.createElement("small");
        nota.textContent = "A animação mostra os primeiros " + limite + " resultados. O total inclui todos os dados.";
        saida.appendChild(nota);
      }
    };
    saida.textContent = "Rolando…";
    if (window.HubPGDados3D) animar(faces, resultados, movimento.checked, mostrar);
    else mostrar();
  });
  document.querySelectorAll("[data-icone]").forEach(e => e.insertAdjacentHTML("afterbegin", icon(e.dataset.icone)));
  document.querySelectorAll("[data-abrir]").forEach(b => b.addEventListener("click", () => document.getElementById(b.dataset.abrir).showModal()));
  document.querySelectorAll("dialog").forEach(d => {
    d.querySelector(".fechar").addEventListener("click", () => d.close());
    d.addEventListener("click", e => {
      const box = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) d.close();
    });
    window.addEventListener("hashchange", () => d.close());
  });
})();
