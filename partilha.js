import { visibleRecords, line } from "./mesa/registros.js";
const server = "https://biblioteca-hubpg.eternalflag256.chatgpt.site";
let pending;
export function publish(c) {
  const win = window.open(server + "/campanhas", "_blank");
  if (!win) {
    alert("Permita a janela de compartilhamento para continuar.");
    return;
  }
  pending = { win, c };
}
addEventListener("message", async (ev) => {
  if (ev.origin !== server || !pending || pending.win !== ev.source || ev.data?.hubCampaign !== "ready")
    return;
  const { c, win } = pending;
  const k = "hubpg-link:" + c.id;
  const source = localStorage.getItem(k) || crypto.randomUUID().replaceAll("-", "");
  localStorage.setItem(k, source);
  let session;
  try {
    const { get } = await import("./mesa/base.js");
    session = await get("sessao/" + c.id);
  } catch {
    win.close();
    alert(
      "Não foi possível ler os registros da campanha neste navegador. Confira o armazenamento e tente de novo.",
    );
    return;
  }
  if (win.closed || pending?.win !== win) return;
  const { titulo, mestre, sistema, sistemaId, resumo, status, capa } = c;
  const campaign = {
    source,
    titulo,
    mestre,
    sistema,
    sistemaId,
    resumo,
    status,
    capa,
    personagens: (c.personagens || []).map(({ nome, jogador, classe, descricao, frases }) => ({
      nome,
      jogador,
      classe,
      descricao,
      frases,
    })),
    sessoes: (c.sessoes || []).map(({ numero, titulo, data, texto }) => ({ numero, titulo, data, texto })),
    registros: visibleRecords(session?.registros),
  };
  win.postMessage({ campaign }, server);
});
export async function shared(key, node, render) {
  const path = location.hash;
  try {
    if (!/^[a-f0-9]{32}$/.test(key)) throw Error();
    const res = await fetch(server + "/partilhas/" + key, { credentials: "omit", cache: "no-store" });
    if (!res.ok) throw Error();
    const c = await res.json();
    if (location.hash !== path) return;
    c.id = "partilha";
    const sec = render(c, true);
    const head = document.createElement("p");
    head.className = "aviso ok";
    head.textContent = "Campanha compartilhada · leitura";
    document.body.dataset.sistema = sec.dataset.sistema;
    node.replaceChildren(head, sec);
    for (const r of c.registros || []) {
      const block = document.createElement("section");
      block.className = "bloco";
      const h = document.createElement("h3"),
        p = document.createElement("p");
      h.textContent = [r.kind, r.when, line(r)].filter(Boolean).join(" · ");
      p.textContent = r.body || "";
      block.append(h, p);
      sec.append(block);
    }
  } catch {
    if (location.hash === path)
      node.textContent =
        "Não foi possível abrir a campanha. Confira a conexão ou peça ao mestre o link atualizado.";
  }
}
