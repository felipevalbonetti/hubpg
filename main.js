import {publish,shared} from "./partilha.js?v=14";
(function () {
  "use strict";

  var menu = document.getElementById("menu");
  var conteudo = document.getElementById("conteudo");

  // Cria um elemento com classe e texto. Usar textContent evita problemas com caracteres especiais.
  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined && texto !== null) e.textContent = texto;
    return e;
  }

  var categorias = {
    ordem: "Investigação e terror", dnd5e: "Dragões e magia",
    conduta: "Mistério sobrenatural", cyberpunk: "Distopia futurista",
    shadowdark: "Masmorras e terror", jojo: "Usuário e Aura", livre: "Sistema personalizado"
  };
  var sistemas = HubPGSistemas.SISTEMAS;
  function cartao(id, titulo, detalhe, destino, compacto) {
    var link = el("a", compacto ? "modelo" : "sistema");
    link.dataset.sistema = id;
    link.href = destino;
    var img = el("img");
    img.src = "assets/" + (categorias[id] ? id : "livre") + ".webp?v=mesa12";
    img.alt = "";
    var texto = el("span", "legenda");
    texto.append(el("strong", "", titulo), el("span", "", detalhe));
    link.append(img, texto);
    return link;
  }

  var grade = document.getElementById("sistemas");
  Object.keys(sistemas).forEach(function (id) {
    var sistema = sistemas[id];
    var detalhe = categorias[id] || sistema.resumo;
    var href = "personagem.html?sistema=" + encodeURIComponent(id);
    var link = cartao(id, sistema.nome, detalhe, href);
    link.dataset.busca = hubpgNorm([sistema.nome, detalhe, id].concat(sistema.aliases).join(" "));
    grade.appendChild(link);
    document.getElementById("modelos").appendChild(cartao(id, sistema.nome, detalhe, href, true));
  });

  document.getElementById("busca").addEventListener("input", function (e) {
    var termo = hubpgNorm(e.target.value);
    Array.from(grade.children).forEach(function (link) {
      link.hidden = !link.dataset.busca.includes(termo);
    });
    document.getElementById("sem-resultado").hidden = !!grade.querySelector("a:not([hidden])");
  });

  // Cartões e setas controlam a mesma ilustração da capa.
  const titulo = document.querySelector("#titulo-sistemas");
  const nome = el("span", "nome-ativo");
  nome.setAttribute("aria-hidden","true");
  const cursor = el("span","cursor-sistemas","↗");
  cursor.setAttribute("aria-hidden","true");
  document.body.append(cursor);
  titulo.after(nome);
  const capa = document.querySelector(".capa");
  const slides = el("div","artes-capa");
  capa.prepend(slides);
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
  const artes = [null,...grade.children];
  const controles=el("div","controle-arte");
  const indice=el("span");
  indice.setAttribute("aria-live","polite");
  const marcadores = el("div", "posicoes-arte");
  marcadores.setAttribute("aria-hidden", "true");
  for (const _ of artes) marcadores.append(el("i"));
  const legenda = el("div", "legenda-arte");
  legenda.append(indice, marcadores);
  controles.setAttribute("role", "group");
  controles.setAttribute("aria-label", "Carrossel de ilustrações");
  slides.setAttribute("aria-hidden", "true");

  // Em aparelhos com movimento reduzido, o visitante pode optar pelo deslize.
  const alternar = el("button", "movimento-arte");
  alternar.type = "button";
  let permitirMovimento = false;
  function atualizarPreferencia() {
    alternar.hidden = !reduzir.matches;
    alternar.textContent = permitirMovimento ? "Desativar deslize" : "Ativar deslize";
  }
  alternar.onclick = () => {
    permitirMovimento = !permitirMovimento;
    atualizarPreferencia();
  };
  reduzir.addEventListener?.("change", atualizarPreferencia);
  atualizarPreferencia();

  let atual = 0, destino = 0, emMovimento;
  function mostrarArte() {
    if (emMovimento || (slides.firstChild && atual === destino)) return;
    atual = destino;
    const card = artes[atual];
    const nova = el("div", "arte-ativa");
    if (card) {
      const img = card.querySelector("img");
      nova.style.backgroundImage = 'url("' + img.src + '")';
      nova.style.backgroundPosition = getComputedStyle(img).objectPosition;
    }
    indice.textContent = card ? card.querySelector("strong").textContent : "HubPG";
    Array.from(marcadores.children).forEach((ponto, i) => ponto.classList.toggle("arte-selecionada", i === atual));

    const anterior = slides.firstElementChild;
    if (!anterior || (reduzir.matches && !permitirMovimento)) {
      slides.replaceChildren(nova);
      return;
    }

    // A nova ilustração entra pela esquerda e empurra a anterior para a direita.
    const trilho = el("div", "trilho-arte");
    trilho.append(nova, anterior);
    slides.append(trilho);
    emMovimento = trilho;
    function concluir() {
      if (emMovimento !== trilho) return;
      slides.replaceChildren(nova);
      emMovimento = null;
      if (destino !== atual) mostrarArte();
    }
    trilho.addEventListener("animationend", concluir);
    trilho.addEventListener("animationcancel", concluir);
    if (getComputedStyle(trilho).animationName === "none") concluir();
  }

  function selecionar(posicao) {
    destino = posicao;
    // Ao percorrer vários cartões, encurte o deslize e siga para o último escolhido.
    if (emMovimento && destino !== atual) {
      for (const anim of emMovimento.getAnimations?.() || []) anim.playbackRate = 3;
    }
    mostrarArte();
  }

  for (const delta of [-1, 1]) {
    const botao = el("button", "troca-arte", delta < 0 ? "‹" : "›");
    botao.type = "button";
    botao.setAttribute("aria-label", delta < 0 ? "Ilustração anterior" : "Próxima ilustração");
    botao.onclick = () => selecionar((destino + delta + artes.length) % artes.length);
    controles.append(botao);
    if (delta < 0) controles.append(legenda);
  }
  legenda.append(alternar);
  capa.querySelector(".limite").append(controles);
  mostrarArte();

  let ativo, retorno;
  function revelar(link) {
    clearTimeout(retorno);
    if(link===ativo)return;
    ativo=link;
    grade.classList.toggle("explorando",!!link);
    for (const item of grade.children) item.classList.toggle("em-foco",item===link);
    titulo.parentElement.classList.toggle("com-nome",!!link);
    if (!link) {
      cursor.hidden=true;
      return;
    }
    selecionar(artes.indexOf(link));
    nome.textContent=link.querySelector("strong").textContent;
    if (!reduzir.matches && nome.animate) {
      nome.animate([{opacity:0,transform:"translateY(55%)"},{opacity:1,transform:"translateY(0)"}],{duration:360,easing:"cubic-bezier(.15,.74,.3,1)"});
    }
  }
  function sair(){
    cursor.hidden=true;
    clearTimeout(retorno);
    retorno=setTimeout(()=>revelar(null),95);
  }
  cursor.hidden=true;
  for (const link of grade.children) {
    link.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")revelar(link)});
    link.addEventListener("pointermove",e=>{
      if(e.pointerType==="touch") return;
      revelar(link);
      if (!reduzir.matches) {
        cursor.hidden=false;
        cursor.style.transform="translate3d("+(e.clientX-21)+"px,"+(e.clientY-21)+"px,0)";
      }
    });
    link.addEventListener("pointerleave",sair);
    link.addEventListener("focus",()=>{if(link.matches(":focus-visible"))revelar(link)});
    link.addEventListener("blur",sair);
  }
  window.addEventListener("scroll",()=>{if(ativo&&!ativo.matches(":hover,:focus-visible"))revelar(null)},{passive:true});

  function mostrarFichas() {
    var salvas = document.getElementById("salvas");
    salvas.replaceChildren();
    var fichas;
    try {
      fichas = JSON.parse(localStorage.getItem("hubpg-fichas") || "[]");
      if (!Array.isArray(fichas)) throw new Error();
    } catch (e) {
      salvas.appendChild(el("p", "vazio", "Não foi possível ler as fichas salvas neste navegador."));
      return;
    }
    fichas.filter(function (f) { return f && f.id && Object.hasOwn(sistemas, f.sistema); })
      .sort(function (a,b) { return String(b.atualizado).localeCompare(String(a.atualizado)); })
      .forEach(function (f) {
        var c = lista.find(function (item) { return item.id === f.campanha; });
        var params = new URLSearchParams({ sistema: f.sistema, ficha: f.id });
        if (f.campanha) params.set("campanha", f.campanha);
        var detalhe = sistemas[f.sistema].nome + (c ? " · " + c.titulo : "");
        var link = cartao(f.sistema, (f.ident && f.ident.nome) || "Sem nome", detalhe, "personagem.html?" + params);
        if (typeof f.foto === "string" && f.foto.startsWith("data:image/")) link.querySelector("img").src = f.foto;
        var item = el("article", "ficha-salva");
        var excluir = el("button", "excluir", "Excluir ficha");
        excluir.type = "button";
        excluir.setAttribute("aria-label", "Excluir ficha de " + link.querySelector("strong").textContent);
        excluir.addEventListener("click", function () {
          if (HubPGExcluirFicha(f)) mostrarFichas();
        });
        item.append(link, excluir);
        salvas.appendChild(item);
      });
    if (!salvas.children.length) salvas.appendChild(el("p", "vazio", "Você ainda não tem fichas. Crie um personagem e preencha o nome para salvar a primeira."));
  }

  function linhaInfo(rotulo, valor) {
    var d = el("div");
    d.appendChild(el("span", null, rotulo));
    d.appendChild(document.createTextNode(valor || "—"));
    return d;
  }

  function formatarData(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? m[3] + "/" + m[2] + "/" + m[1] : (iso || "");
  }

  function montarMenu(lista, ativoId) {
    menu.textContent = "";
    lista.forEach(function (c) {
      var a = el("a", null, c.titulo);
      a.href = "#" + encodeURIComponent(c.id);
      if (c.id === ativoId) a.setAttribute("aria-current", "true");
      menu.appendChild(a);
    });
  }

  const player=()=>localStorage.getItem("hubpg-modo")==="player";
  document.querySelector("#papel").onclick=()=>{
    localStorage.setItem("hubpg-modo",player()?"gm":"player");mostrar()
  };
  function montarCampanha(c,leitura=false) {
    var sec = el("section", "campanha");
    sec.id = "campanha-" + c.id;

    sec.appendChild(el("h2", "faixa", c.titulo));

    var info = el("div", "ficha-info");
    info.appendChild(linhaInfo("Sistema:", c.sistema));
    info.appendChild(linhaInfo("Mestre:", c.mestre));
    var st = el("div");
    st.appendChild(el("span", null, "Status:"));
    st.appendChild(el("span", "status", c.status || "—"));
    info.appendChild(st);
    sec.appendChild(info);

    var acoes = el("div", "acoes");
    var s = (typeof HubPGSistemas !== "undefined") ? HubPGSistemas.daCampanha(c) : null;
    sec.dataset.sistema = s.id;
    if(/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/=]+$/i.test(c.capa)){
      const cover=sec.querySelector("h2");cover.style.setProperty("--arte",'url("'+c.capa+'")');cover.classList.add("capa-personalizada");
    }
    var rotuloBotao = "Criar personagem" + (s ? " · " + (s.id === "livre" ? "ficha livre" : s.nome) : "");
    var criar = el("a", "btn", rotuloBotao);
    criar.href = "personagem.html?campanha=" + encodeURIComponent(c.id);
    acoes.appendChild(criar);
    const mesa=el("a","btn btn-claro","Abrir mesa da campanha");
    mesa.href="mesa.html?"+new URLSearchParams({campanha:c.id,titulo:c.titulo,sistema:s.id});
    acoes.appendChild(mesa);
    const editar=el("a","btn btn-claro","Editar campanha");
    editar.href="admin.html?"+new URLSearchParams({editar:c.id});
    if(!player()&&!leitura){
      const enviar=el("button","btn btn-claro","Compartilhar");
      enviar.onclick=()=>publish(c);
      acoes.append(editar,enviar)
    }
    if(!leitura)sec.appendChild(acoes);

    var bResumo = el("div", "bloco");
    bResumo.appendChild(el("h3", "faixa", "Resumo"));
    bResumo.appendChild(el("p", "resumo", c.resumo || ""));
    sec.appendChild(bResumo);

    var bPers = el("div", "bloco");
    bPers.appendChild(el("h3", "faixa", "Personagens"));
    if (c.personagens && c.personagens.length) {
      var grade = el("div", "personagens");
      c.personagens.forEach(function (p) {
        var cartao = el("article", "cartao");
        cartao.appendChild(el("h4", null, p.nome));
        var meta = [p.classe, p.jogador ? "jogador: " + p.jogador : ""].filter(Boolean).join(" · ");
        cartao.appendChild(el("p", "meta", meta));
        if (p.descricao) cartao.appendChild(el("p", null, p.descricao));
        for (const frase of String(p.frases || "").split("\n").map(v=>v.trim()).filter(Boolean))
          cartao.appendChild(el("blockquote", "fala", "“"+frase+"”"));
        grade.appendChild(cartao);
      });
      bPers.appendChild(grade);
    } else {
      bPers.appendChild(el("p", "vazio", "Nenhum personagem registrado ainda."));
    }
    sec.appendChild(bPers);

    var bSes = el("div", "bloco");
    bSes.appendChild(el("h3", "faixa", "Diário de sessões"));
    if (c.sessoes && c.sessoes.length) {
      var ol = el("ol", "sessoes");
      c.sessoes.slice().sort(function (a, b) { return (b.numero || 0) - (a.numero || 0); })
        .forEach(function (s) {
          var li = el("li", "sessao");
          li.appendChild(el("h4", null, "Sessão " + (s.numero || "") + (s.titulo ? " — " + s.titulo : "")));
          if (s.data) li.appendChild(el("div", "data", formatarData(s.data)));
          li.appendChild(el("p", null, s.texto || ""));
          ol.appendChild(li);
        });
      bSes.appendChild(ol);
    } else {
      bSes.appendChild(el("p", "vazio", "Nenhuma sessão registrada ainda."));
    }
    sec.appendChild(bSes);

    return sec;
  }

  var lista = [];
  var origem = { origem: "arquivo" };
  var carregado = false;

  function mostrar() {
    const link=location.hash.startsWith("#partilha/");
    document.getElementById("gestao").hidden=link;
    document.querySelector("#papel").textContent=player()?"Modo jogador · trocar":"Modo mestre · trocar";
    document.querySelector("#gestao a").hidden=player();
    menu.hidden=link;
    var biblioteca = location.hash === "#/fichas";
    document.getElementById("inicio").hidden = !!location.hash;
    document.getElementById("mesas").hidden = biblioteca;
    document.getElementById("biblioteca").hidden = !biblioteca;
    if (biblioteca) {
      document.title = "Minhas fichas · HubPG";
      mostrarFichas();
      return;
    }
    document.title = location.hash ? "Campanhas · HubPG" : "HubPG · Fichas e campanhas de RPG";
    conteudo.textContent = "";
    if (!carregado) {
      conteudo.appendChild(el("p", "vazio", "Carregando campanhas…"));
      return;
    }

    if(link){
      conteudo.textContent="Abrindo campanha…";
      shared(location.hash.slice(10),conteudo,montarCampanha);
      return;
    }
    if (origem.origem === "local") {
      conteudo.appendChild(el("p", "aviso ok", "Você está vendo sua cópia local. Só este navegador mostra essas alterações."));
    } else if (origem.erroLocal) {
      conteudo.appendChild(el("p", "aviso", "Não foi possível abrir a cópia local. Exibindo as campanhas publicadas."));
    }

    if (origem.erro) {
      conteudo.appendChild(el("p", "aviso",
        "Não consegui falar com a nuvem agora. Estas são as campanhas da cópia local; recarregue a página para tentar de novo."));
    }

    if (!lista.length) {
      conteudo.appendChild(el("p", "vazio", origem.origem === "nuvem"
        ? "Nenhuma campanha ainda. Entre no admin para criar a primeira."
        : "Nenhuma campanha por aqui. Clique em “Gerenciar campanhas” para criar uma."));
      menu.textContent = "";
      return;
    }

    var id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) { id = ""; }
    var atual = lista.filter(function (c) { return c.id === id; })[0] || lista[0];

    montarMenu(lista, atual.id);
    const sec=montarCampanha(atual);
    conteudo.appendChild(sec);
    document.getElementById("mesas").setAttribute("data-tema", atual.tema || "ordem");
    if (location.hash) document.title = atual.titulo + " · HubPG";
  }

  window.addEventListener("hashchange", function () {
    mostrar();
    window.scrollTo(0, 0);
  });

  window.addEventListener("pageshow", function (e) {
    if (e.persisted && location.hash === "#/fichas") mostrarFichas();
    else if(e.persisted && D && !D.configurado()) atualizarCampanhas();
  });
  function atualizarCampanhas(){
    origem=D.lerLocal();
    lista=origem.lista;
    mostrar();
  }
  window.addEventListener("storage", e=>{
    if (D && !D.configurado() && e.key?.startsWith("hubpg-campanhas:")) atualizarCampanhas();
  });
  window.addEventListener("storage", function (e) {
    if (location.hash === "#/fichas" && e.key === "hubpg-fichas") mostrarFichas();
  });
  mostrar();

  var D = window.HubPGDados;
  var pedido = D ? D.carregar()
                 : Promise.resolve({ lista: (typeof CAMPANHAS !== "undefined" && CAMPANHAS) || [], origem: "arquivo" });
  pedido.then(function (r) {
    lista = r.lista;
    origem = r;
    carregado = true;
    mostrar();
  });
})();
