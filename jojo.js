// Controles específicos da ficha de JoJo. Tudo fica no navegador.
(function () {
  "use strict";

  function el(tag, classe, texto) {
    const no=document.createElement(tag);
    if (classe) no.className=classe;
    if (texto!=null) no.textContent=texto;
    return no;
  }
  function secao(titulo,classe) {
    const s=el("section","ficha-bloco "+classe);
    s.append(el("h3","faixa",titulo));
    return s;
  }

  function pares(d,f,salvar) {
    const b=secao(d.titulo,d.bonus?"largo":"");
    const grade=el("div","pares-jojo");
    const colunas=d.bonus ? [d.itens.slice(0,13),d.itens.slice(13)] : [d.itens];
    for (const itens of colunas) {
      const tabela=el("table");
      const topo=tabela.createTHead().insertRow();
      const nomes=["Usuário","Aura"];
      for (const nome of [d.bonus?"Perícia":"Atributo",...nomes]) topo.append(el("th","",nome));
      const corpo=tabela.createTBody();
      for (const {id,rotulo} of itens) {
        const linha=corpo.insertRow();
        linha.append(el("th","",rotulo));
        nomes.forEach((nome,i)=>{
          const chave=(i?"aura-":"usuario-")+id;
          const campo=el("input");
          campo.type="number";
          campo.value=f.numeros[chave] ?? "";
          campo.placeholder=d.bonus?"+0":"—";
          campo.id="num-"+chave;
          campo.setAttribute("aria-label",rotulo+" · "+nome);
          campo.addEventListener("input",()=>{
            f.numeros[chave]=campo.value;
            salvar();
          });
          linha.insertCell().append(campo);
        });
      }
      grade.append(tabela);
    }
    b.append(grade);
    return b;
  }

  function radar(sis,f,salvar) {
    const b=secao("Perfil da Aura","largo");
    b.append(el("p","ajuda","Opcional. Escolha uma nota de A a E para cada eixo. A é a maior nota. Os bônus de combate ficam separados."));
    const grade=el("div","perfil-aura");
    const canvas=el("canvas");
    canvas.width=840;
    canvas.height=604;
    canvas.setAttribute("aria-hidden","true");
    const notas=el("div","grade-campos");
    function ponto(i,r) {
      const a=i*Math.PI/3;
      return [420+Math.sin(a)*r,302-Math.cos(a)*r];
    }
    function desenhar() {
      const c=canvas.getContext("2d");
      if (!c) return;
      c.clearRect(0,0,840,604);
      const pontos=sis.eixos.map((e,i)=>ponto(i,raio(f.escolhas[e.id])*42));
      c.lineWidth=2;
      c.strokeStyle="#795b88";
      for (let j=1;j<=5;j++) {
        c.beginPath();
        sis.eixos.forEach((e,i)=>c.lineTo(...ponto(i,j*42)));
        c.closePath(); c.stroke();
      }
      c.beginPath();
      c.arc(420,302,226,0,2*Math.PI);
      c.stroke();
      c.textAlign="center"; c.textBaseline="middle";
      sis.eixos.forEach((e,i)=>{
        c.beginPath(); c.moveTo(420,302); c.lineTo(...ponto(i,226)); c.stroke();
        const [x,y]=ponto(i,266);
        c.fillStyle="#fff3ed"; c.font="bold 25px sans-serif";
        c.fillText(e.rotulo,x,y-9);
        c.fillStyle="#ffd078"; c.font="bold 28px sans-serif";
        c.fillText(f.escolhas[e.id]||"–",x,y+20);
      });
      const preenchido=i=>raio(f.escolhas[sis.eixos[i].id])>0;
      c.beginPath();
      pontos.forEach((p,i)=>{
        const proximo=(i+1)%pontos.length;
        if (!preenchido(i) || !preenchido(proximo)) return;
        c.moveTo(...p); c.lineTo(...pontos[proximo]);
      });
      c.lineWidth=5; c.strokeStyle="#ff83c2"; c.stroke();
      if (pontos.every((p,i)=>preenchido(i))) {
        c.beginPath();
        pontos.forEach(p=>c.lineTo(...p));
        c.closePath(); c.fillStyle="#fc63aa5c"; c.fill();
      }
      pontos.forEach(([x,y],i)=>{
        if (!preenchido(i)) return;
        c.beginPath(); c.arc(x,y,8,0,2*Math.PI); c.fillStyle="#ffe3a6"; c.fill();
      });
    }
    for (const e of sis.eixos) {
      const campo=el("div","campo");
      const label=el("label","",e.rotulo);
      const select=el("select");
      label.htmlFor=select.id="nota-"+e.id;
      select.add(new Option("Sem nota",""));
      for (const n of "ABCDE") select.add(new Option(n,n));
      select.value=f.escolhas[e.id]||"";
      select.addEventListener("change",()=>{
        f.escolhas[e.id]=select.value;
        desenhar(); salvar();
      });
      campo.append(label,select); notas.append(campo);
    }
    grade.append(canvas,notas); b.append(grade);
    desenhar();
    return b;
  }

  function raio(nota) {
    return nota && /^[A-E]$/.test(nota) ? 5-"ABCDE".indexOf(nota) : 0;
  }

  // Aceita os títulos do modelo em texto mesmo quando a mensagem perdeu as quebras de linha.
  function interpretar(sis,original) {
    const texto=original.normalize("NFC").replace(/\r/g,"").trim();
    const d={ident:{},numeros:{},listas:{poderes:[]},textos:{},atuais:{},maximos:{}};
    const limpo=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    const termos=new Map();
    function termo(id,...nomes) { nomes.forEach(n=>termos.set(limpo(n),id)); }
    sis.identidade.forEach(c=>termo(c.id,c.rotulo));
    sis.pares.forEach(c=>termo("par-"+c.id,c.rotulo));
    termo("genero","Gêne./Sexua.","Gênero/Sexualidade");
    termo("aura","Aura","Stand");
    termo("qualidades","Qualidade e Defeitos","Qualidades e Defeitos");
    termo("poderes","Poder de Aura","Poderes de Aura");
    termo("secao","Atributos","Status","Perícias");
    termo("vida","Vida");
    termo("alcance","Alcance");
    termo("poder","Poder");
    for (const b of sis.layout) {
      if (b.tipo==="campos") b.itens.forEach(c=>termo(c.id,c.rotulo));
      if (b.tipo==="texto") termo(b.id,b.titulo);
    }
    termo("historia","História");
    const padroes=[...termos.keys()].sort((a,b)=>b.length-a.length)
      .map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/ /g,"\\s+"));
    const marcadores=new RegExp("(?:^|\\s)("+padroes.join("|")+")\\s*[:;]","g");
    const trechos=[];
    let emPoderes=false;
    for (const m of limpo(texto).matchAll(marcadores)) {
      const id=termos.get(m[1].replace(/\s+/g," "));
      if (emPoderes && !["inventario","aparencia","historia"].includes(id)) continue;
      emPoderes=id==="poderes";
      trechos.push({id,pos:m.index,inicio:m.index+m[0].length});
    }
    trechos.forEach(({id,inicio},i)=>{
      let valor=texto.slice(inicio,trechos[i+1]?.pos).trim();
      if (sis.identidade.some(c=>c.id===id)) {
        valor=valor.replace(/\b(\d+)\s+fichas$/i,(_,n)=>{ d.ident.fichas=n; return ""; }).trim();
      }
      if (!valor || id==="secao") return;
      if (id.startsWith("par-")) {
        const par=valor.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)/);
        if (!par) return;
        d.numeros["usuario-"+id.slice(4)]=Number(par[1]);
        d.numeros["aura-"+id.slice(4)]=Number(par[2]);
      } else if (id==="vida") {
        const vidas=[...valor.matchAll(/(\d+)\s*\/\s*(\d+)/g)];
        vidas.slice(0,2).forEach((v,j)=>{
          const chave=j?"pvAura":"pv";
          d.atuais[chave]=Number(v[1]); d.maximos[chave]=Number(v[2]);
        });
      } else if (id==="poderes") {
        // Uma mensagem sem quebras de linha pode ter títulos sem pontuação antes deles.
        const titulos=[...valor.matchAll(/(?:^|\n+|(?<=[.!?)])\s+|(?<=[\p{Ll}\d])\s+(?=\p{Lu}))([^.:;!?\n]{1,60}):/gu)];
        let inicio=0, nome="";
        for (const titulo of titulos) {
          const texto=valor.slice(inicio,titulo.index).trim();
          if (nome || texto) d.listas.poderes.push({nome,texto});
          nome=titulo[1].trim();
          inicio=titulo.index+titulo[0].length;
        }
        d.listas.poderes.push({nome,texto:valor.slice(inicio).trim()});
      } else if (["aparencia","inventario","historia","qualidades"].includes(id)) d.textos[id]=valor;
      else d.ident[id]=valor;
    });
    if (!d.ident.nome || trechos.length<2) return null;
    return d;
  }

  function colar(sis,aplicar) {
    const dialog=el("dialog","colar-jojo");
    dialog.setAttribute("aria-label","Colar ficha de JoJo");
    const area=el("textarea");
    area.setAttribute("aria-label","Texto da ficha");
    area.placeholder="Nome: …  Aura: …  Vida: 12/12 | 18/18\nAtributos; Destreza: 2 / 3 …\nPerícias; Intuição: +1 / +4 …";
    const resumo=el("p","ajuda");
    resumo.setAttribute("role","status");
    const importar=el("button","btn","Criar nova ficha");
    const cancelar=el("button","btn btn-claro","Cancelar");
    importar.disabled=true;
    let dados;
    area.addEventListener("input",()=>{
      dados=interpretar(sis,area.value);
      importar.disabled=!dados;
      resumo.textContent=dados ?
        dados.ident.nome+" · "+Object.keys(dados.numeros).length/2+" de "+sis.pares.length+" pares · "+dados.listas.poderes.length+" poderes. Confira os campos após importar." :
        "Inclua Nome e pelo menos outro campo identificado.";
    });
    importar.onclick=()=>{ if (dados) { aplicar(dados); dialog.close(); } };
    cancelar.onclick=()=>dialog.close();
    dialog.append(el("h2","","Colar ficha"),el("p","ajuda","Cole o texto do personagem. Isso cria uma ficha neste navegador e mantém as anteriores."),area,resumo,importar,cancelar);
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog); dialog.showModal();
  }

  window.HubPGJojo={pares,radar,colar,raio};
})();
