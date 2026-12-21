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
      if (bloco.tipo==="lista") grupos.push([bloco.titulo,(f.listas[bloco.id]||[]).map(item=>descrever(item,bloco.campos))]);
      if (bloco.tipo==="texto") grupos.push([bloco.titulo,[f.textos[bloco.id] || ""]]);
    }
    return grupos;
  }

  async function gerar(sistema,f,ctx,campanha) {
    const { PDFDocument,StandardFonts,rgb }=await biblioteca();
    const conduta=sistema.id==="conduta";
    let pdf;
    if (conduta) {
      const resposta=await fetch("assets/conduta-modelo.pdf");
      if (!resposta.ok) throw new Error("Modelo indisponível.");
      pdf=await PDFDocument.load(await resposta.arrayBuffer());
    } else pdf=await PDFDocument.create();
    const fonte=await pdf.embedFont(StandardFonts.Helvetica);
    const negrito=await pdf.embedFont(StandardFonts.HelveticaBold);
    const caracteres=new Set(fonte.getCharacterSet());
    const texto=v=>String(v??"").normalize("NFC").replace(/\r\n?/g,"\n").replace(/\t/g,"    ");
    const seguro=v=>Array.from(texto(v),c=>c==="\n" || caracteres.has(c.codePointAt(0)) ? c : "?").join("");
    const nome=texto(f.ident.nome || "Personagem");
    pdf.setTitle(nome+" · "+sistema.nome);
    pdf.setCreator("HubPG");
    let foto;
    if (/^data:image\/jpe?g;base64,/i.test(f.foto)) foto=await pdf.embedJpg(f.foto);
    else if (/^data:image\/png;base64,/i.test(f.foto)) foto=await pdf.embedPng(f.foto);
    function retrato(p,x,y,w,h) {
      if (!foto) return;
      const {width,height}=foto.scaleToFit(w,h);
      p.drawImage(foto,{x:x+(w-width)/2,y:y+(h-height)/2,width,height});
    }
    const tinta=rgb(.115,.106,.14), ouro=rgb(.94,.69,.34), branco=rgb(1,1,1);
    const grupos=conduta ? [] : secoes(sistema,f,ctx);

    if (conduta) {
      const pagina=pdf.getPage(0);
      const form=pdf.getForm();
      pagina.drawText("Jogador:",{x:80,y:761,size:7.5,font:fonte});
      retrato(pagina,397,611,181,217);
      const valores={...f.ident,...f.numeros,...ctx.v,...f.textos};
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
        const cabe=()=>multi ? linhas(valor,fonte,tamanho,width-6).length*tamanho*1.32<=height-5 :
          fonte.widthOfTextAtSize(valor,tamanho)<width-2;
        while (!cabe() && tamanho>6) tamanho-=.5;
        const excede=!cabe();
        if (excede || valor!==original) {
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

    // A4 com paginação automática, também usado para o que excede o modelo de A Conduta.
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
    for (const [titulo,itens] of grupos) {
      if (!pagina || y<103) novaPagina();
      secao(titulo);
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
      if (conduta && i<2) return;
      p.drawLine({start:{x:35,y:37},end:{x:560,y:37},color:ouro,thickness:1});
      p.drawText("HubPG     /     "+sistema.nome,{x:35,y:20,font:fonte,size:9,color:tinta});
      p.drawText((i+1)+" / "+pdf.getPageCount(),{x:518,y:20,font:negrito,size:9,color:tinta});
    });
    return pdf.save({updateFieldAppearances:false});
  }

  window.HubPGExportarPDF=async function(sistema,f,ctx,campanha,arquivo) {
    const dados=await gerar(sistema,JSON.parse(JSON.stringify(f)),ctx,campanha);
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([dados],{type:"application/pdf"}));
    link.download=arquivo+".pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  };
})();
