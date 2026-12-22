// Poliedros em coordenadas 3D, projetados sobre um canvas sem dependência de WebGL.
(function () {
  "use strict";
  const tau = 2 * Math.PI;
  const soma = (a,b) => a.map((v,i) => v+b[i]);
  const escala = (a,k) => a.map(v => v*k);
  const sub = (a,b) => soma(a,escala(b,-1));
  const produto = (a,b) => a.reduce((r,v,i) => r+v*b[i],0);
  const cruz = ([x,y,z],[a,b,c]) => [y*c-z*b, z*a-x*c, x*b-y*a];
  const unitario = a => escala(a,1/Math.hypot(...a));
  const centro = vs => escala(vs.reduce(soma),1/vs.length);
  const cache = new Map();

  function vertices(n) {
    const phi = (1 + Math.sqrt(5))/2, vs = [];
    for (const a of [-1,1]) {
      for (const b of [-1,1]) {
        if (n===4) vs.push([a,b,a*b]);
        if (n===6 || n===12) vs.push([a,b,1],[a,b,-1]);
        if (n===20 || n===12) {
          const t = n===20 ? a : a/phi;
          vs.push([0,t,b*phi],[b*phi,0,t],[t,b*phi,0]);
        }
      }
      if (n===8) vs.push([0,0,a],[a,0,0],[0,a,0]);
    }
    if (n===10) {
      // Trapezoedro pentagonal: cada polo e três vértices do anel são coplanares.
      const h=1.18, c=Math.cos(tau/10);
      vs.push([0,0,h],[0,0,-h]);
      for (let i=0;i<10;i++) vs.push([Math.cos(tau*i/10),Math.sin(tau*i/10),(-1)**i*h*(1-c)/(1+c)]);
    }
    const raio = Math.max(...vs.map(v => Math.hypot(...v)));
    return vs.map(v => escala(v,1/raio));
  }

  // Só os planos que deixam todos os vértices do mesmo lado são faces externas.
  function malha(n) {
    if (cache.has(n)) return cache.get(n);
    const vs = vertices(n), faces = new Map();
    for (let i=0;i<vs.length;i++) for (let j=i+1;j<vs.length;j++) for (let k=j+1;k<vs.length;k++) {
      const normal = unitario(cruz(sub(vs[j],vs[i]),sub(vs[k],vs[i])));
      const dist = vs.map(v => produto(normal,sub(v,vs[i])));
      if (Math.min(...dist)<-1e-6 && Math.max(...dist)>1e-6) continue;
      const ids = vs.map((_,m)=>m).filter(m => Math.abs(dist[m])<1e-6);
      if (faces.has(ids.join())) continue;
      const pontos=ids.map(m=>vs[m]), meio=centro(pontos);
      const z=produto(normal,meio)<0 ? escala(normal,-1) : normal;
      const topo=n===10 ? pontos.find(v=>Math.abs(v[2])===1) : pontos[0];
      const y=unitario(sub(meio,topo)), x=cruz(y,z);
      const angulo=v=>Math.atan2(produto(sub(v,meio),y),produto(sub(v,meio),x));
      pontos.sort((a,b)=>angulo(a)-angulo(b));
      faces.set(ids.join(), {pontos,meio,x,y,z});
    }
    const lista=Array.from(faces.values());
    cache.set(n,lista);
    return lista;
  }

  // A orientação final é relativa à face sorteada e independe da taxa de quadros.
  function desenhar(ctx,n,valor,tempo,indice,modo,desvio) {
    const faces=malha(n), alvo=faces[valor-1];
    const resto=(1-tempo)**1.55;
    const balanco=Math.sin(tempo*8*Math.PI)*Math.sin(tempo*Math.PI)*.26;
    const ax=resto*(tau*1.9+indice)+balanco;
    const ay=desvio*4+resto*(tau+indice*.4);
    const az=resto*4+balanco+(n===6 ? Math.PI/4 : 0);
    function rot(v) {
      let a=produto(v,alvo.x), b=produto(v,alvo.y), c=produto(v,alvo.z);
      [b,c]=[b*Math.cos(ax)-c*Math.sin(ax),b*Math.sin(ax)+c*Math.cos(ax)];
      [a,c]=[a*Math.cos(ay)+c*Math.sin(ay),c*Math.cos(ay)-a*Math.sin(ay)];
      return [a*Math.cos(az)-b*Math.sin(az),a*Math.sin(az)+b*Math.cos(az),c];
    }
    function projetar(v) {
      const [x,y,z]=rot(v), perspectiva=4.8/(5.4-z);
      return [x*perspectiva,y*perspectiva];
    }
    faces.forEach((face,i)=>{
      const {pontos,meio,x,y,z}=face;
      const normal=rot(z);
      if (normal[2]*5.4 <= produto(z,meio)) return;
      const luz=Math.max(0,produto(normal,[-.45,-.65,.61]));
      const cs=pontos.map(projetar);
      ctx.beginPath();
      cs.forEach(([a,b],j)=>j ? ctx.lineTo(a,b) : ctx.moveTo(a,b));
      ctx.closePath();
      const metal=ctx.createLinearGradient(-.45,-.9,.35,.9);
      const tom=modo==="unidade" ? 204 : 19;
      metal.addColorStop(0,`hsl(${tom+10} 61% ${16+luz*36}%)`);
      metal.addColorStop(.5,`hsl(${tom} 66% ${8+luz*23}%)`);
      metal.addColorStop(1,`hsl(${tom-6} 75% ${5+luz*13}%)`);
      ctx.fillStyle=metal;ctx.fill();
      ctx.lineJoin="round";ctx.lineWidth=.038;ctx.strokeStyle="#40210e";ctx.stroke();
      ctx.lineWidth=.019;ctx.strokeStyle=luz>.5 ? "#ffe0a4" : "#c48a43";ctx.stroke();
      const [cx,cy]=projetar(meio);
      const horizontal=sub(projetar(soma(meio,x)),[cx,cy]);
      const vertical=sub(projetar(soma(meio,y)),[cx,cy]);
      ctx.save();ctx.clip();
      ctx.transform(...horizontal,...vertical,cx,cy);
      if (n===6) ctx.rotate(-Math.PI/4);
      const tamanho={4:.79,6:.72,8:.59,10:.50,12:.46,20:.39}[n];
      ctx.font="bold "+(tamanho*100)+"px Georgia, serif";
      ctx.scale(.01,.01);
      ctx.textAlign="center";ctx.textBaseline="middle";
      const numero=modo==="dezena" ? i+"0" : modo==="unidade" ? i : i+1;
      ctx.fillStyle=face===alvo && tempo===1 ? "#fff4c9" : "#ffda93";
      ctx.fillText(String(numero),0,2);
      ctx.restore();
    });
  }

  window.HubPGDados3D = function(canvas) {
    const ctx=canvas.getContext("2d");
    let frame;
    return function(faces, valores, animar, concluir) {
      if (!ctx) return concluir?.();
      cancelAnimationFrame(frame);
      const pares=faces===100;
      const itens=valores.slice(0,pares ? 3 : 6).flatMap(v=>pares
        ? [[10,Math.floor((v%100)/10)+1,"dezena"],[10,v%10+1,"unidade"]]
        : [[faces,v,"normal"]]);
      // Desenha no tamanho da bandeja inclusive em telas de alta densidade.
      const w=canvas.clientWidth||620,h=canvas.clientHeight||305;
      const densidade=Math.min(3,window.devicePixelRatio||1);
      canvas.width=Math.round(w*densidade);
      canvas.height=Math.round(h*densidade);
      ctx.setTransform(densidade,0,0,densidade,0,0);
      // A câmera fica a prumo. O salto muda a escala e a sombra, nunca a posição no plano.
      const colunas=itens.length>3 ? Math.ceil(itens.length/2) : itens.length;
      const linhas=Math.ceil(itens.length/colunas);
      const raio=Math.min(76,h*(linhas === 1 ? 0.258 : 0.152),w/(2.93*colunas));
      const inicio=performance.now(),duracao=1660;
      const origem=Math.random()<.5 ? 1 : -1;
      const batidas=[0,.39,.66,.84,.95,1];
      const trajetorias=itens.map((_,i)=>{
        const fila=Math.floor(i/colunas), n=Math.min(colunas,itens.length-fila*colunas);
        const x=w/2+(i%colunas-(n-1)/2)*raio*2.42;
        const y=h/2+(fila-(linhas-1)/2)*raio*2.45;
        const angulo=origem*(.28+Math.random()*.44)+i*2.37+(Math.random()<.5?Math.PI:0);
        return {x,y,dx:Math.cos(angulo),dy:Math.sin(angulo)};
      });
      // Reflexão nas quatro bordas da bandeja.
      function refletir(pos,tamanho) {
        const margem=raio*1.11,livre=tamanho-2*margem;
        return margem+Math.abs(((pos-margem+livre)%(2*livre)+2*livre)%(2*livre)-livre);
      }
      function altura(t) {
        const j=batidas.findIndex(fim=>fim>t);
        if (j<1) return 0;
        const dt=batidas[j]-batidas[j-1];
        const u=(t-batidas[j-1])/dt;
        return 4*u*(1-u)*(dt/.39)**2;
      }
      function pintar(agora) {
        ctx.clearRect(0,0,w,h);
        let continuar=false;
        itens.forEach(([n,v,modo],i)=>{
          const t=animar ? Math.min(1,Math.max(0,(agora-inicio-i*55)/duracao)) : 1;
          if (t<1) continuar=true;
          const salto=altura(t);
          const {x,y,dx,dy}=trajetorias[i];
          const distancia=(1-t)**2*w*1.38;
          const px=refletir(x+dx*distancia,w),py=refletir(y+dy*distancia,h);
          ctx.save();ctx.translate(px,py);ctx.scale(raio,raio);
          const sombra=ctx.createRadialGradient(.05,.08,.25,.07,.1,1.08+salto*.2);
          sombra.addColorStop(0,"#000e");sombra.addColorStop(1,"#0000");
          ctx.save();ctx.globalAlpha=1-salto*.63;
          ctx.translate(.13*salto,.19*salto);ctx.fillStyle=sombra;ctx.fillRect(-1.5,-1.5,3,3);ctx.restore();
          ctx.scale(1+salto*.12,1+salto*.12);
          desenhar(ctx,n,v,t,i,modo,(px-x)/w);
          ctx.restore();
        });
        if (continuar) frame=requestAnimationFrame(pintar);
        else concluir?.();
      }
      pintar(inicio);
    };
  };
})();
