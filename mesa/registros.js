export const groups = {
  atlas: ["Personagem", "Criatura", "Facção", "Localidade"],
  tempo: ["Sessão", "Acontecimento"],
  vinculos: ["Relação"],
  inventario: ["Item"],
  memoria: ["Homenagem"],
  missoes: ["Principal", "Secundária", "Secreta"],
};
export const sections = {
  atlas: "Enciclopédia",
  tempo: "Linha do tempo",
  vinculos: "Relações",
  inventario: "Inventário",
  memoria: "Cemitério",
  missoes: "Missões",
};
export const visibleRecords = (rows) =>
  (rows || [])
    .filter((x) => x.kind !== "Secreta" && !x.private && Object.values(groups).flat().includes(x.kind))
    .map(({ id, kind, name, body, extra, who, when, state, qty }) => ({
      id,
      kind,
      name,
      body,
      extra,
      who,
      when,
      state,
      qty,
    }));
export function campaignRows(c) {
  return [
    ...(c?.personagens || []).map((p) => ({
      kind: "Personagem",
      name: p.nome,
      body: p.descricao,
      extra: p.classe,
      who: p.jogador,
    })),
    ...(c?.sessoes || []).map((s) => ({
      kind: "Sessão",
      name: "Sessão " + (s.numero || "") + " · " + (s.titulo || ""),
      when: s.data,
      body: s.texto,
    })),
  ];
}
export function line(r) {
  if (r.kind === "Relação") return [r.name, r.extra, r.who].filter(Boolean).join("  ·  ");
  if (r.kind === "Homenagem")
    return [r.name, r.extra && "Causa da morte · " + r.extra, r.who && "“" + r.who + "”"]
      .filter(Boolean)
      .join(" · ");
  return [r.kind === "Item" ? r.name + " × " + r.qty : r.name, r.state, r.who, r.extra]
    .filter(Boolean)
    .join(" · ");
}
