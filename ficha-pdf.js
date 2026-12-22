// Gera o PDF no dispositivo. A biblioteca e o formulário são baixados do próprio site.
(function () {
  "use strict";
  let carregando;
  function biblioteca() {
    if (!carregando) carregando = new Promise((resolve,reject) => {
      const script = document.createElement("script");
      script.src = "assets/vendor/pdf-lib.min.js";
      script.onload = () => resolve(window.PDFLib);
      script.onerror = () => { carregando=null; reject(new Error("Biblioteca de PDF indisponível.")); };
      document.head.appendChild(script);
    });
    return carregando;
  }

  function linhas(texto, fonte, tamanho, largura) {
    const lista=[];
    for (const paragrafo of texto.split("\n")) {
      let linha="";
      for (const palavra of paragrafo.split(/ +/)) {
        const nova=linha ? linha+" "+palavra : palavra;
        if (fonte.widthOfTextAtSize(nova,tamanho)<=largura) { linha=nova; continue; }
        if (linha) lista.push(linha);
        linha="";
        let medida=0;
        for (const letra of palavra) {
          const avanco=fonte.widthOfTextAtSize(letra,tamanho);
          if (medida+avanco>largura) { lista.push(linha); linha=""; medida=0; }
          linha+=letra;
          medida+=avanco;
        }
      }
      lista.push(linha);
    }
    return lista;
  }

  function descrever(item,campos) {
    return campos.filter(c=>item[c.k]!=null && item[c.k]!=="")
      .map(c=>c.ph+": "+item[c.k]).join("   /   ");
  }

  function secoes(sistema,f,ctx) {
    const grupos=[];
    const identidade=sistema.identidade.map(c=>{
      const valor=f.ident[c.id];
      const opcao=c.opcoes && c.opcoes.find(o=>o[0]===valor);
      return c.rotulo+": "+(opcao ? opcao[1] : valor || "—");
    });
    grupos.push(["Identidade",identidade]);
    if (sistema.atributos) {
      const modo=ctx.modo;
      const atributos=sistema.atributos.lista.map(a=>{
        const mod=sistema.atributos.modificador;
        const extra=f.extras[a.id] || 0;
        const bonus=ctx.bonus[a.id] || 0;
        let t=a.sigla+" "+ctx.v[a.id];
        if (mod) t+=" ("+hubpgSinal(mod(ctx.v[a.id]))+")";
        if (extra || bonus) t+=" [base "+f.base[a.id]+", raça "+hubpgSinal(bonus)+", extra "+hubpgSinal(extra)+"]";
        return t;
      });
      grupos.push(["Atributos", [modo.nome,atributos.join("    /    ")]]);
    }
    if (sistema.recursos) grupos.push(["Recursos", sistema.recursos(f,ctx.v).map(r=>
      r.nome+": "+(f.atuais[r.id] ?? r.max)+" / "+r.max)]);
    if (sistema.derivados) grupos.push(["Valores calculados", [sistema.derivados(f,ctx.v).map(d=>d.rotulo+": "+d.valor).join("   /   ")]]);
    if (sistema.pericias) {
      const dados=sistema.pericias.lista.map(p=>{
        const treinada=ctx.fixas.includes(p.id) || !!f.pericias[p.id];
        return p.nome+(treinada?"*":"")+"  "+sistema.pericias.calc(p,treinada,ctx.v,f);
      });
      grupos.push(["Perícias  ·  * treinada",dados.reduce((a,s,i)=>{
        if (i%3===0) a.push([]);
        a.at(-1).push(s);
        return a;
      },[]).map(l=>l.join("     /     "))]);
    }
    for (const bloco of sistema.layout) {
      if (bloco.tipo==="numeros") grupos.push([bloco.titulo,bloco.itens.map(x=>x.rotulo+": "+(f.numeros[x.id] ?? "—"))]);
      if (bloco.tipo==="lista") grupos.push([bloco.titulo,(f.listas[bloco.id]||[]).map(item=>descrever(item,bloco.campos))]);
      if (bloco.tipo==="texto") grupos.push([bloco.titulo,[f.textos[bloco.id] || ""]]);
    }
    return grupos;
  }

  // Os nomes correspondem aos campos dos formulários em assets/.
  function preencherModelo(sistema,f,ctx,form,grupos) {
    const v=ctx.v;
    const dados={...f.ident,...f.numeros,...v,...f.textos};
    for (const c of sistema.identidade) {
      const opcao=c.opcoes?.find(o=>o[0]===f.ident[c.id]);
      if (opcao) dados[c.id]=opcao[1];
    }
    for (const r of sistema.recursos(f,v)) {
      dados[r.id+"-max"]=r.max;
      dados[r.id]=f.atuais[r.id] ?? r.max;
    }
    const calculados=sistema.derivados?.(f,v) || [];
    const valores=Object.fromEntries(calculados.map(d=>[d.rotulo,d.valor]));
    const itens=id=>f.listas[id] || [];
    const juntar=id=>itens(id).map(item=>[item.nome,item.texto].filter(Boolean).join(" — ")).join("\n");
    const anexar=(titulo,linhas)=>{ if (linhas.length) grupos.push([titulo,linhas]); };
    function tabela(id,limite) {
      const bloco=sistema.layout.find(d=>d.id===id);
      itens(id).slice(0,limite).forEach((item,i)=>{
        for (const c of bloco.campos) dados[id+"-"+i+"-"+c.k]=item[c.k];
      });
      anexar(bloco.titulo+" · continuação",itens(id).slice(limite).map(item=>descrever(item,bloco.campos)));
    }
    if (sistema.id==="ordem") {
      Object.assign(dados,{nex:"5",regraNex:"X",defesa:valores.Defesa,desloc:valores.Deslocamento,
        "patente-inv":dados.patente});
      for (const p of sistema.pericias.lista) {
        const bonus=ctx.fixas.includes(p.id) || f.pericias[p.id] ? 5 : 0;
        dados["bonus-"+p.id]=bonus;
        dados["treino-"+p.id]=bonus;
      }
      tabela("ataques",5);
      tabela("habilidades",20);
      tabela("equipamentos",22);
      anexar("Detalhes do inventário",itens("equipamentos").slice(0,22).filter(x=>x.texto)
        .map(x=>(x.nome||"Item")+" — "+x.texto));
    }
    if (sistema.id==="dnd5e") {
      Object.assign(dados,{
        CharacterName:dados.nome, "CharacterName 2":dados.nome, ClassLevel:dados.classe+" 1",
        PlayerName:dados.jogador, Race:dados.raca, Background:dados.antecedente, Alignment:dados.alinhamento,
        ProfBonus:valores["Bônus de proficiência"], AC:valores["CA (Defesa sem Armadura)"] ?? valores["CA (sem armadura)"],
        Initiative:valores.Iniciativa, Speed:valores.Deslocamento, HPMax:dados["pv-max"], HPCurrent:dados.pv,
        HDTotal:1, HD:valores["Dado de vida"], Passive:valores["Percepção passiva"],
        Backstory:dados.historia, Equipment:juntar("equipamentos"), "Features and Traits":juntar("caracteristicas")
      });
      for (const a of sistema.atributos.lista) {
        const chave="Salvaguarda "+a.sigla;
        dados["mod-"+a.id]=hubpgSinal(sistema.atributos.modificador(v[a.id]));
        dados["prof-"+a.id]=valores[chave+" (prof.)"] ? "X" : "";
        dados["save-"+a.id]=valores[chave] ?? valores[chave+" (prof.)"];
      }
      for (const p of sistema.pericias.lista) {
        dados["per-"+p.id]=sistema.pericias.calc(p,!!f.pericias[p.id],v,f);
        dados["treino-"+p.id]=f.pericias[p.id] ? "X" : "";
      }
      tabela("armas",3);
      const atributo={mago:"int",druida:"sab",clerigo:"sab",bruxo:"car",feiticeiro:"car",bardo:"car"}[f.ident.classe];
      if (atributo) {
        const ataque=sistema.atributos.modificador(v[atributo])+Number(dados.ProfBonus);
        dados["Spellcasting Class 2"]=dados.classe;
        dados["SpellcastingAbility 2"]=atributo.toUpperCase();
        dados["SpellSaveDC 2"]=8+ataque;
        dados["SpellAtkBonus 2"]=hubpgSinal(ataque);
      }
      const contagem={}, descricoes=[];
      for (const m of itens("magias")) {
        const nivel=m.circulo || "0";
        const i=contagem[nivel] || 0;
        const id="magia-"+nivel+"-"+i;
        contagem[nivel]=i+1;
        dados[id]=m.nome;
        if (m.texto || !form.getFieldMaybe(id)) descricoes.push((nivel==="0"?"Truque":nivel+"º círculo")+" · "+[m.nome,m.texto].filter(Boolean).join(" — "));
      }
      anexar("Magias",descricoes);
    }
    if (sistema.id==="jojo") {
      function vida(id) {
        const max=f.maximos[id] ?? 0;
        return (f.atuais[id] ?? max)+" / "+max;
      }
      dados.vida=vida("pv");
      dados.vidaAura=vida("pvAura");
      dados.aura2=f.ident.aura;
      for (const eixo of [...sistema.eixos,...sistema.eixosUsuario]) dados["nota-"+eixo.id]=f.escolhas[eixo.id];
      const pericias=sistema.layout.find(b=>b.tipo==="pares" && b.bonus);
      for (const {id} of pericias.itens) {
        for (const prefixo of ["usuario-","aura-"]) {
          const n=f.numeros[prefixo+id];
          if (n!=="" && n!=null && Number(n)>=0) dados[prefixo+id]="+"+Number(n);
        }
      }
      if (form.getFieldMaybe("aura2") && form.getFieldMaybe("vidaUsuario")) {
        for (const eixo of sistema.eixos) dados["mini-"+eixo.id]=f.escolhas[eixo.id];
        Object.assign(dados,{
          jogadorStand:dados.jogador, xpStand:dados.xp, vidaUsuario:dados.vida, defesaUsuario:dados.defesa,
          descResumida:dados.descStand, equipStand:dados.inventario, habilidades:juntar("poderes"),
          "bonus-habilidades":dados.proficiencia, "bonus-pericias":dados.proficiencia,
          notasStand:[["Alcance",dados.alcanceAura],["Poder",dados.poder],["Sobrevida",dados.sobrevida]]
            .filter(([,v])=>v).map(([k,v])=>k+"\n"+v).join("\n\n")
        });
        // Os pares da mesa têm perícias e atributos diferentes dos dois formulários.
        const detalhes=sistema.identidade.filter(c=>!form.getFieldMaybe(c.id)&&dados[c.id])
          .map(c=>c.rotulo+": "+dados[c.id]);
        if (dados.resistencias) detalhes.push("Resistências: "+dados.resistencias);
        if (dados.alcance) detalhes.push("Bônus de alcance: "+dados.alcance);
        anexar("Personagem",detalhes);
        const pares=sistema.pares.map(c=>({
          id:c.id, nome:c.rotulo, valores:[dados["usuario-"+c.id],dados["aura-"+c.id]]
        })).filter(c=>c.valores.some(v=>v!=null&&v!==""));
        if (pares.length) grupos.push(["Atributos e perícias  ·  Usuário / Aura",pares,"pares"]);
      } else tabela("poderes",6);
      return dados;
    }
    if (sistema.id==="shadowdark") {
      for (const a of sistema.atributos.lista) {
        dados["mod-"+a.id]=hubpgSinal(sistema.atributos.modificador(v[a.id]));
      }
      const max=f.maximos.pv;
      dados.vida=[f.atuais.pv ?? max,max].filter(n=>n!=null && n!=="").join(" / ");
      if (dados.ca==null || dados.ca==="") dados.ca=valores["CA sem armadura"];
      tabela("equipamentos",20);
      anexar("Anotações",[dados.jogador && "Jogador: "+dados.jogador,dados.historia].filter(Boolean));
    }
    if (sistema.id==="cyberpunk") {
      dados.notas=[dados.jogador && "Jogador: "+dados.jogador,dados.aliases && "Outras identidades: "+dados.aliases,dados.notas].filter(Boolean).join("\n");
      dados.grave=valores["Limiar de ferimento grave"];
      dados.morte=valores["Teste de morte"];
      dados["emp-max"]=v.emp;
      dados.emp=sistema.atributoTreino(f,v,"emp");
      sistema.treinos.forEach((p,i)=>{
        dados[p.id]=f.numeros[p.id] ?? 0;
        dados["attr-"+(i+1)]=dados[p.attr];
        dados["base-"+(i+1)]=Number(dados[p.attr])+Number(dados[p.id]);
      });
      tabela("armas",6);
      tabela("equipamentos",19);
      tabela("amigos",3);
      tabela("amores",3);
      tabela("inimigos",3);
      const contagem={}, adicionais=[];
      for (const item of itens("implantes")) {
        const local=item.local || "audio";
        const i=contagem[local] || 0;
        const id=local+"-"+i+"-";
        contagem[local]=i+1;
        if (form.getFieldMaybe(id+"nome")) {
          dados[local]="X";
          dados[id+"nome"]=item.nome;
          dados[id+"texto"]=item.texto;
        } else adicionais.push([sistema.implantes[local],item.nome,item.texto].filter(Boolean).join(" — "));
      }
      anexar("Cyberware · continuação",adicionais);
    }
    return dados;
  }

  async function gerar(sistema,f,ctx,campanha,serie,pares) {
    const { PDFDocument,StandardFonts,rgb }=await biblioteca();
    const conduta=sistema.id==="conduta";
    const modelo=["ordem","cyberpunk","dnd5e","conduta","shadowdark","jojo"].includes(sistema.id);
    let pdf;
    if (modelo) {
      const resposta=await fetch("assets/"+sistema.id+(serie?"-serie-modelo":pares?"-pares":"-modelo")+".pdf?v=oficina10");
      if (!resposta.ok) throw new Error("Modelo indisponível.");
      pdf=await PDFDocument.load(await resposta.arrayBuffer());
    } else pdf=await PDFDocument.create();
    const fonte=await pdf.embedFont(StandardFonts.Helvetica);
    const negrito=await pdf.embedFont(StandardFonts.HelveticaBold);
    const caracteres=new Set(fonte.getCharacterSet());
    const texto=v=>String(v??"").normalize("NFC").replace(/\r\n?/g,"\n").replace(/\t/g,"    ");
    const seguro=v=>Array.from(texto(v),c=>c==="\n" || caracteres.has(c.codePointAt(0)) ? c : "?").join("");
    const nome=texto(serie ? f.ident.serie || "Série" : f.ident.nome || "Personagem");
    pdf.setTitle(nome+" · "+sistema.nome);
    pdf.setCreator("HubPG");
    let foto;
    if (!serie && sistema.id!=="jojo" && /^data:image\/jpe?g;base64,/i.test(f.foto)) foto=await pdf.embedJpg(f.foto);
    else if (!serie && sistema.id!=="jojo" && /^data:image\/png;base64,/i.test(f.foto)) foto=await pdf.embedPng(f.foto);
    function retrato(p,x,y,w,h) {
      if (!foto) return;
      const {width,height}=foto.scaleToFit(w,h);
      p.drawImage(foto,{x:x+(w-width)/2,y:y+(h-height)/2,width,height});
    }
    const tinta=rgb(.115,.106,.14), ouro=rgb(.94,.69,.34), branco=rgb(1,1,1);
    const originais=pdf.getPageCount();
    const grupos=modelo ? [] : secoes(sistema,f,ctx);

    if (modelo) {
      const pagina=pdf.getPage(0);
      const form=pdf.getForm();
      let valores;
      if (serie) {
        valores={...f.ident,...f.textos};
        for (let i=1;i<=15;i++) valores["regra"+i]=f.marcas["regra"+i]?.[0] ? "X" : "";
      } else if (conduta) {
        pagina.drawText("Jogador:",{x:80,y:761,size:7.5,font:fonte});
        retrato(pagina,397,611,181,217);
        valores={...f.ident,...f.numeros,...ctx.v,...f.textos};
        valores["mov-iniciativa"]=f.numeros.iniciativa;
        for (const r of sistema.recursos(f,ctx.v)) {
          const max=f.maximos[r.id] ?? 0;
          valores[r.id]=f.atuais[r.id] ?? max;
          valores[r.id+"-max"]=max;
        }
        for (const p of sistema.pericias.lista) valores[p.id]=f.pericias[p.id] ? "X" : "";
        for (const [id,chave] of [["morrendo","turno-morrendo"],["enlouquecendo","enlouquecendo"]]) {
          (f.marcas[id]||[]).forEach((v,i)=>{valores[chave+"-"+(i+1)]=v?"X":"";});
        }
        valores["ferida-grave"]=f.marcas.ferida?.[0] ? "X" : "";
        valores["tipo-"+f.escolhas["protecao-tipo"]]="X";
        const nomes={crit:"critico",peso:"espaco"};
        for (const bloco of sistema.layout.filter(d=>d.tipo==="lista")) {
          const limite={ataques:8,condicoes:5,equipamentos:7}[bloco.id];
          const itens=f.listas[bloco.id]||[];
          itens.slice(0,limite).forEach((item,i)=>{
            for (const c of bloco.campos) {
              let campo=nomes[c.k] || c.k;
              if (campo==="nome") campo=bloco.id==="equipamentos"?"equipamento":"condicao";
              valores[campo+"-"+(i+1)]=item[c.k];
            }
          });
          if (itens.length>limite) grupos.push([bloco.titulo+" · continuação",itens.slice(limite).map(item=>descrever(item,bloco.campos))]);
        }
      } else {
        valores=preencherModelo(sistema,f,ctx,form,grupos);
        if (sistema.id==="jojo") {
          for (const [i,key] of ["foto","fotoStand"].entries()) {
            const crop=await HubPGJojo.recorte(f,key);
            if (!crop) continue;
            const image=await pdf.embedPng(crop.canvas.toDataURL());
            const escala=pagina.getWidth()/736;
            const pos=pares ? {x:452,y:i?654:652,width:104,height:104} :
              {x:515*escala,y:788*escala,width:168*escala,height:168*escala};
            pdf.getPage(i).drawImage(image,pos);
          }
          // Os centros e passos correspondem aos dois gráficos do formulário.
          function perfil(page,eixos,cx,cy,passo) {
            const pontos=eixos.map(({id},i)=>{
              const r=passo*HubPGJojo.raio(f.escolhas[id]);
              return r ? {x:cx+r*Math.sin(i*Math.PI/3),y:cy+r*Math.cos(i*Math.PI/3)} : null;
            });
            const color=rgb(.71,.16,.42);
            pontos.forEach((start,i)=>{
              if (!start) return;
              const end=pontos[(i+1)%pontos.length];
              if (end) page.drawLine({start,end,color,thickness:passo*.14});
              page.drawCircle({...start,size:passo*.24,color});
            });
          }
          if (pares) {
            perfil(pagina,sistema.eixosUsuario,100,88,6);
            perfil(pdf.getPage(1),sistema.eixos,150,671,13);
          } else {
            const escala=pagina.getWidth()/736;
            perfil(pagina,sistema.eixosUsuario,368*escala,584*escala,13*escala);
            perfil(pagina,sistema.eixos,319*escala,116*escala,10*escala);
            perfil(pdf.getPage(1),sistema.eixos,368*escala,520*escala,18*escala);
          }
        }
        if (sistema.id==="dnd5e") retrato(pdf.getPage(1),36,444,162,218);
        if (sistema.id==="cyberpunk") retrato(pagina,18,394,181,128);
        if (foto && ["ordem","shadowdark"].includes(sistema.id)) grupos.unshift(["Retrato",[]]);
      }
      const extras=[];
      for (const campo of form.getFields()) {
        const id=campo.getName();
        const original=texto(valores[id]);
        if (!original) continue;
        let valor=seguro(original);
        const {width,height}=campo.acroField.getWidgets()[0].getRectangle();
        let tamanho=Math.min(18,height*.74);
        const multi=campo.isMultiline();
        if (multi) tamanho=10;
        if (!multi) valor=valor.replace(/\n/g," ");
        const cabe=()=>multi ? linhas(valor,fonte,tamanho,width-6).length*tamanho*1.32<=height-5 :
          fonte.widthOfTextAtSize(valor,tamanho)<width-2;
        while (!cabe() && tamanho>(sistema.id==="jojo" && !pares && !multi ? 4 : 6)) tamanho-=.5;
        const excede=!cabe();
        if (excede || seguro(original)!==original) {
          extras.push(id.replace(/-/g," ")+": "+original);
          valor=width<25 ? "*" : "Ver anexo";
          tamanho=Math.min(tamanho,(width-2)/fonte.widthOfTextAtSize(valor,1));
        }
        campo.setText(valor);
        campo.acroField.setDefaultAppearance("/Helv " + tamanho.toFixed(2) + " Tf 0 g");
        campo.updateAppearances(fonte);
      }
      if (extras.length) grupos.push(["Anexo · campos completos",extras]);
    }

    // A4 com paginação automática, também usado para o que excede os formulários.
    let pagina,y;
    function novaPagina() {
      const primeira=pdf.getPageCount()===0;
      pagina=pdf.addPage([595.2,841.92]);
      const cabecalho=primeira ? 113 : 66;
      pagina.drawRectangle({x:0,y:842-cabecalho,width:596,height:cabecalho,color:tinta});
      pagina.drawRectangle({x:0,y:839-cabecalho,width:596,height:3,color:ouro});
      pagina.drawText("HubPG   /   "+sistema.nome,{x:36,y:811,font:negrito,size:12,color:ouro});
      const titulo=seguro(nome).replace(/\n/g," ");
      const max=primeira && foto ? 420 : 520;
      let curto=titulo.slice(0,72);
      while (negrito.widthOfTextAtSize(curto,primeira ? 23 : 13)>max-18) curto=curto.slice(0,-1);
      pagina.drawText(curto+(curto.length<titulo.length?"…":""),{x:36,y:primeira ? 772 : 791,font:negrito,size:primeira ? 23 : 13,color:branco});
      if (primeira) {
        retrato(pagina,469,739,93,93);
        pagina.drawText(seguro(campanha || "Ficha de personagem").slice(0,65),{x:36,y:750,font:fonte,size:10,color:branco});
      }
      y=842-cabecalho-23;
    }
    function secao(titulo) {
      pagina.drawRectangle({x:35,y:y-23,width:525,height:25,color:rgb(.94,.925,.90)});
      pagina.drawRectangle({x:35,y:y-23,width:3,height:25,color:ouro});
      pagina.drawText(seguro(titulo),{x:45,y:y-15,font:negrito,size:11,color:tinta});
      y-=40;
    }
    // Preserva símbolos fora de WinAnsi (por exemplo, nomes com outros alfabetos).
    async function linhaUnicode(linha) {
      const c=document.createElement("canvas");
      c.width=1572; c.height=51;
      const g=c.getContext("2d");g.font="32px sans-serif";g.fillStyle="#211e26";
      g.fillText(linha,0,35,c.width);
      const img=await pdf.embedPng(c.toDataURL());
      pagina.drawImage(img,{x:38,y:y-5,width:524,height:17});
    }
    for (const [titulo,itens,tipo] of grupos) {
      const linhasPares=tipo==="pares" ? Math.ceil(itens.length/2) : 0;
      if (!pagina || y<103+linhasPares*25) novaPagina();
      secao(titulo);
      if (tipo==="pares") {
        const form=pdf.getForm();
        itens.forEach(({id,nome,valores},i)=>{
          const x=i<linhasPares?38:307, base=y-(i%linhasPares)*25;
          pagina.drawText(nome,{x,y:base-7,font:fonte,size:10,color:tinta});
          valores.forEach((v,j)=>{
            const campo=form.createTextField("par-"+(j?"aura-":"usuario-")+id);
            campo.setText(String(v??""));
            campo.addToPage(pagina,{x:x+144+j*55,y:base-13,width:51,height:19,
              borderWidth:.5,borderColor:rgb(.75,.72,.7),font:fonte});
            campo.setFontSize(10);
            campo.updateAppearances(fonte);
          });
        });
        y-=linhasPares*25+8;
        continue;
      }
      if (titulo==="Retrato") {
        retrato(pagina,36,y-154,154,154);
        y-=174;
        continue;
      }
      for (const item of itens.length ? itens : ["—"]) {
        const escrito=texto(item || "—");
        for (const parte of escrito.split("\n")) {
          if (parte===seguro(parte)) {
            for (const linha of linhas(parte,fonte,10.5,516)) {
              if (y<55) { novaPagina(); secao(titulo+" · continuação"); }
              if (linha) pagina.drawText(linha,{x:39,y,font:fonte,size:10.5,color:tinta});
              y-=15;
            }
          } else {
            const chars=Array.from(parte);
            for (let i=0;i<chars.length;i+=55) {
              if (y<55) { novaPagina(); secao(titulo+" · continuação"); }
              await linhaUnicode(chars.slice(i,i+55).join(""));y-=18;
            }
          }
        }
        y-=3;
      }
      y-=10;
    }
    pdf.getPages().forEach((p,i)=>{
      if (i<originais) return;
      p.drawLine({start:{x:35,y:37},end:{x:560,y:37},color:ouro,thickness:1});
      p.drawText("HubPG     /     "+sistema.nome,{x:35,y:20,font:fonte,size:9,color:tinta});
      p.drawText((i+1)+" / "+pdf.getPageCount(),{x:518,y:20,font:negrito,size:9,color:tinta});
    });
    return pdf.save({updateFieldAppearances:false});
  }

  window.HubPGExportarPDF=async function(sistema,f,ctx,campanha,arquivo,serie=false,pares=false) {
    const dados=await gerar(sistema,JSON.parse(JSON.stringify(f)),ctx,campanha,serie,pares);
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([dados],{type:"application/pdf"}));
    link.download=arquivo+".pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
})();
