import { photograph, hasPhoto } from "./fotos.js?v=mesa12";
import { surface, tabletop } from "./materiais.js?v=mesa12";
// Modelos de cena. As medidas usam a largura de referência de 794 unidades.
export const themes = {
  ordem: [
    "Ordem Paranormal",
    "Ordo Realitas",
    "Arquivo de contenção",
    "O sinal na neblina",
    "Agente Vera",
    "Elite",
    "#872f32",
    "#242530",
    "#f4ece0",
    "⌖",
    "O rádio transmite a mesma frase desde que isolamos o casarão. A voz é de alguém que ainda está aqui.",
  ],
  dnd5e: [
    "D&D 5e",
    "Coroa de Valedouro",
    "Guarda da torre",
    "O dragão de cobre",
    "Elara do Vale",
    "Cinzel",
    "#922736",
    "#331921",
    "#ffe6a8",
    "⚜",
    "As pegadas terminam no portão da cidadela. Sob as pedras, o tesouro ainda guarda o calor do dragão.",
  ],
  conduta: [
    "A Conduta",
    "Instituto do Limiar",
    "Divisão de ocorrências",
    "O andar ausente",
    "Elias Moreira",
    "Tinos",
    "#74262d",
    "#19191b",
    "#e1dace",
    "✠",
    "O elevador abriu em um corredor que não existe na planta. A porta ao fundo tinha o nosso nome.",
  ],
  cyberpunk: [
    "Cyberpunk RED",
    "Kairo Dynamics",
    "Segurança de rede",
    "Protocolo Neon",
    "Vex 77",
    "Chakra",
    "#c22548",
    "#101b31",
    "#5af8e7",
    "⚡",
    "O implante registrou um segundo pulso. Alguém copiou os dados antes que a rede caísse.",
  ],
  shadowdark: [
    "Shadowdark",
    "Irmandade da Cinza",
    "Vigília das criptas",
    "A cripta sem luz",
    "Ivar Corvo",
    "Unifraktur",
    "#694730",
    "#1e1e1c",
    "#e6d5ae",
    "☠",
    "Resta uma tocha. A porta de ferro só abre no escuro. Ouvimos três batidas vindas do outro lado.",
  ],
  jojo: [
    "JoJo’s Bizarre Adventure",
    "Fundação Aurora",
    "Pesquisa de Stands",
    "O segundo reflexo",
    "Liam Viturino",
    "Bangers",
    "#9a2960",
    "#30204b",
    "#ffd765",
    "★",
    "O reflexo do suspeito se moveu antes dele. Smooth Criminal já sabia o que aconteceria.",
  ],
  livre: [
    "Ficha livre",
    "Cidade de Aurora",
    "Arquivo municipal",
    "O último trem",
    "Alex Portela",
    "Lora",
    "#275964",
    "#162732",
    "#f8d790",
    "✦",
    "O relógio da estação parou às 23h17. Nessa mesma hora, alguém comprou uma passagem sem destino.",
  ],
};
const sections = {
  "Aventuras e relíquias": [
    ["edict", "Pergaminho de missão", 1040],
    ["chart", "Mapa do tesouro", 620],
    ["tablet", "Inscrição em pedra", 554],
  ],
  Fotografias: [
    ["fold", "Foto dobrada", 586],
    ["instant", "Foto Polaroid", 940],
    ["bloody", "Polaroid com sangue", 940],
    ["burnt", "Polaroid queimada", 940],
    ["both", "Polaroid queimada e manchada", 940],
    ["album", "Álbum de fotos", 620],
  ],
  "Cartões e registros": [
    ["pass", "Cartão de acesso", 500],
    ["bank", "Cartão bancário", 500],
    ["id", "Carteira de identidade", 510],
    ["driver", "Carteira de motorista · CNH", 510],
    ["vote", "Título de eleitor", 500],
    ["voted", "Comprovante de voto", 416],
    ["job", "Carteira de trabalho", 1050],
    ["birth", "Certidão de nascimento", 1123],
    ["bracelet", "Pulseira hospitalar", 175],
    ["autopsy", "Exame necroscópico", 1123],
  ],
  "Papel e arquivos": [
    ["wanted", "Cartaz de procurado", 1080],
    ["book", "Livro · capa", 1090],
    ["spread", "Livro aberto", 558],
    ["journal", "Diário", 1034],
    ["paper", "Jornal impresso", 1100],
    ["note", "Bilhete pequeno", 442],
    ["letter", "Carta com selo", 552],
    ["crack", "Carta com selo rachado", 552],
    ["folder", "Pasta de arquivos fechada", 574],
    ["open", "Pasta aberta", 566],
    ["board", "Quadro negro", 545],
  ],
  "Telas e mensagens": [
    ["insta", "Instagram · publicação", 1120],
    ["web", "Jornal digital", 820],
    ["wiki", "Wikipedia · verbete", 830],
    ["inbox", "Caixa de entrada de e-mail", 622],
    ["email", "E-mail aberto", 686],
    ["chats", "WhatsApp · conversas", 1396],
    ["chat", "WhatsApp · conversa aberta", 1396],
    ["lock", "Tela bloqueada · celular", 1448],
    ["call", "Telefonema", 1448],
    ["windows", "Tela bloqueada · Windows", 448],
    ["explorer", "Pasta do Windows", 552],
  ],
  "Chaves e mídias": [
    ["key", "Chave antiga", 360],
    ["flatkey", "Chave de apartamento", 360],
    ["fob", "Chave eletrônica", 360],
    ["usb", "Pendrive", 322],
    ["vinyl", "Disco de vinil", 794],
    ["cd", "CD", 794],
    ["tape", "Fita cassete", 504],
  ],
};
export const formats = Object.entries(sections).flatMap(([section, items]) =>
  items.map(([id, label, h]) => ({ id, label, h, section })),
);
const fantasy = new Set([
  "wanted",
  "book",
  "spread",
  "journal",
  "note",
  "letter",
  "crack",
  "key",
  "edict",
  "chart",
  "tablet",
]);
const excluded = {
  cyberpunk: [
    "vote",
    "voted",
    "job",
    "driver",
    "birth",
    "key",
    "letter",
    "crack",
    "edict",
    "chart",
    "tablet",
  ],
  ordem: ["edict"],
  conduta: ["edict"],
  jojo: ["edict", "job", "vote", "voted"],
};
export const medieval = (system) => system === "dnd5e" || system === "shadowdark";
export function catalogFor(system) {
  return formats.filter(({ id }) => (medieval(system) ? fantasy.has(id) : !excluded[system]?.includes(id)));
}
export const marks = {
  none: "Sem efeito",
  fold: "Dobra",
  bloody: "Sangue",
  burnt: "Queimada",
  both: "Queimada e manchada",
};
const props = ["bank", "id", "driver", "vote", "voted", "job", "birth", "autopsy", "bracelet", "pass"];
export function model(id, system, level = 1) {
  const { label, h } = formats.find((f) => f.id === id);
  const [, org, dept, title, actor, font, accent, dark, light, sign, clue] = themes[system];
  const ink = "#25232a",
    white = "#ffffff",
    muted = "#686575";
  const d = {
    id: crypto.randomUUID(),
    title: label + " · " + org,
    system,
    kind: id,
    h,
    items: [],
    paper: "white",
    age: 0,
    frame: false,
    mark: marks[id] ? id : "none",
  };
  const is = (...ids) => ids.includes(id);
  function add(type, x, y, w, size, text = "", color = ink, face = "DM", align = "center", angle = 0) {
    const p = { type, x, y, w, size, text, color, font: face, align, angle, alpha: 100, filter: "none" };
    d.items.push(p);
    return p;
  }
  const text = (x, y, w, size, t, c = ink, f = "DM", align = "left") =>
    add("text", x, y, w, size, t, c, f, align);
  const mid = (y, size, t, c = ink, f = "DM", x = 34, w = 726) => text(x, y, w, size, t, c, f, "center");
  function bar(x, y, w, height, color) {
    const item = add("bar", x, y, w, height, "", color);
    if (is("chat", "call", "lock") && x > 0 && height > 45) item.radius = id === "call" ? 53 : 23;
    return item;
  }
  const photo = (x, y, w, height) =>
    Object.assign(add("pic", x, y, w, 0), { ratio: height / w, src: "", slot: true });
  const seal = (x, y, w, t, size = 24) => add("stamp", x, y, w, size, t, accent, "Elite", "center", -7);
  const header = (name) => {
    bar(0, 0, 794, 95, dark);
    text(34, 22, 624, 32, name, light, font);
    mid(11, 50, sign, light, "DM", 670, 94);
  };
  const field = (y, name, val, x = 292, w = 460) => {
    text(x, y, w, 16, name.toUpperCase(), accent, "monospace");
    text(x, y + 25, w, 27, val, ink, "DM");
  };
  if (is("pass", "bank", "id", "driver", "vote", "voted")) d.mm = 86;
  if (is("fold", "instant", "bloody", "burnt", "both", "note")) d.mm = 100;
  if (is("cd", "tape", "usb", "flatkey", "key", "fob")) d.mm = 120;
  if (id === "edict") {
    d.paper = "parchment";
    d.age = 60;
    d.frame = true;
    mid(85, 62, sign, accent);
    mid(190, 28, org, ink, "Cinzel");
    mid(271, 46, title, accent, font);
    bar(197, 383, 400, 2, accent);
    text(117, 442, 560, 29, clue, ink, "Lora");
    text(117, 690, 560, 24, "Por ordem de " + dept + ", trazei a prova antes da próxima lua.", ink, "Fell");
    mid(852, 36, actor, accent, font);
  } else if (id === "chart") {
    d.paper = "parchment";
    d.age = 58;
    d.frame = true;
    text(65, 53, 560, 32, title, accent, font);
    text(86, 437, 270, 21, "Passo do Corvo", ink, "Fell");
    text(479, 159, 278, 22, system === "shadowdark" ? "Cripta da Cinza" : "Torre de Cobre", ink, "Fell");
    mid(439, 19, "Sete léguas a leste", ink, "Lora", 425, 305);
    mid(185, 51, "×", accent, "Lora", 536, 70);
  } else if (id === "tablet") {
    d.paper = "night";
    mid(66, 72, sign, "#f0dfbd");
    mid(172, 39, title, "#f3dab4", font);
    mid(284, 27, clue, "#fff0d9", "Fell", 94, 606);
    mid(448, 24, "◆   ◇   ◆   ◇   ◆", "#d1b488");
  } else if (is("fold", "instant", "bloody", "burnt", "both")) {
    d.paper = "file";
    d.age = 12;
    if (id === "fold") {
      photo(14, 14, 766, h - 28);
      bar(36, h - 76, 380, 42, dark).alpha = 80;
      text(51, h - 68, 350, 16, org + "   /   07", light, font);
    } else {
      photo(39, 38, 716, 715);
      mid(788, 40, title, ink, font);
      mid(860, 20, "07   /   " + org, accent, "Elite");
    }
  } else if (is("album", "open", "spread")) {
    d.paper = id === "open" ? "parchment" : "file";
    d.age = 28;
    if (id === "album") {
      for (let j = 0; j < 2; j++) {
        const x = 26 + j * 397;
        bar(x, 48, 344, 486, white);
        photo(x + 15, 65, 314, 370);
        mid(456, 23, j ? actor : title, ink, font, x, 344);
      }
      mid(556, 20, org, accent, "Elite");
    } else if (id === "spread") {
      mid(58, 28, title, accent, font, 40, 313);
      text(43, 154, 305, 20, clue, ink, "Lora");
      text(441, 71, 305, 20, "A pista seguinte estava no verso da página.\n\n" + clue, ink, "Lora");
      mid(493, 16, "34", ink, "DM", 36, 320);
      mid(493, 16, "35", ink, "DM", 438, 320);
    } else {
      bar(28, 48, 345, 470, white);
      bar(421, 32, 348, 493, "#fffbec");
      text(49, 75, 295, 23, dept, accent, font);
      photo(51, 157, 294, 288);
      text(446, 63, 294, 24, actor, ink, font);
      text(446, 133, 291, 19, clue, ink, "Elite");
      seal(464, 396, 231, "ARQUIVADO", 21);
    }
  } else if (is("pass", "id", "driver", "vote")) {
    d.paper = "file";
    header(
      id === "pass" ? org : { driver: "CNH · Trânsito", id: "Identidade", vote: "Registro eleitoral" }[id],
    );
    photo(34, 123, 225, 266);
    field(123, "Nome", actor);
    field(207, id === "pass" ? "Setor" : "Emissor", id === "pass" ? dept : org);
    field(
      294,
      id === "pass" ? "Credencial" : id === "driver" ? "Categoria" : id === "vote" ? "Distrito" : "Registro",
      id === "pass"
        ? "ACESSO   /   NÍVEL " + level
        : id === "driver"
          ? "V • Veículo de patrulha"
          : id === "vote"
            ? "Torre Norte  /  Sala 13"
            : "RPG — LUME — 07",
    );
    bar(34, 411, 720, 5, accent);
    text(35, 427, 713, 17, id === "pass" ? "ÁREA CONTROLADA   //   " + actor : dept, ink, "monospace");
  } else if (id === "bank") {
    d.paper = "night";
    text(55, 48, 620, 38, org, light, font);
    mid(34, 68, sign, light, "DM", 635, 108);
    text(55, 278, 695, 41, "RPGX  ••••  ••••  LUME", white, "monospace");
    text(56, 372, 580, 29, actor, light);
    text(617, 371, 142, 22, "CRÉDITO", white);
  } else if (id === "voted") {
    d.paper = "file";
    header("Comprovante de voto");
    field(132, "Assembleia", org, 43, 696);
    field(222, "Eleitor", actor, 43, 448);
    text(44, 322, 664, 23, "Ciclo 07  ·  Distrito da Torre", ink, "Elite");
    seal(500, 242, 219, "VOTOU");
  } else if (id === "bracelet") {
    text(120, 18, 532, 21, org, accent, font);
    text(120, 56, 526, 29, actor);
    text(120, 102, 540, 17, "ALA 07   /   LEITO 13   /   " + dept, muted, "monospace");
  } else if (is("birth", "job", "autopsy")) {
    d.paper = "file";
    d.age = 20;
    mid(61, 27, org, accent, font);
    mid(128, 41, label, ink, font);
    bar(65, 217, 664, 3, accent);
    const labels =
      id === "birth"
        ? ["Data e local de nascimento", "Filiação", "Registro", "Observações"]
        : id === "job"
          ? ["Admissão", "Função", "Empregador", "Anotações"]
          : ["Data e hora do exame", "Identificação do corpo", "Achados externos", "Conclusão preliminar"];
    if (id !== "birth") photo(64, 263, 195, 245);
    field(263, "Nome", actor, 295, 406);
    field(354, labels[0], "12 de junho  •  03h17", 295, 440);
    field(
      447,
      labels[1],
      id === "birth" ? "Família do Vale" : id === "job" ? "Investigador" : "Caso A-17",
      295,
      435,
    );
    field(565, labels[2], dept, 65, 664);
    text(65, 678, 655, 18, labels[3].toUpperCase(), accent, "monospace");
    text(65, 722, 655, 23, clue, ink, "Elite");
    seal(451, 915, 261, "REGISTRO", 26);
  } else if (id === "wanted") {
    d.paper = "parchment";
    d.age = 70;
    d.frame = true;
    mid(55, 76, "PROCURADO", accent, medieval(system) ? "Cinzel" : "Bangers");
    mid(181, 23, org, ink, font);
    photo(112, 249, 570, 459);
    mid(738, 48, actor, ink, font);
    mid(831, 24, "Informações na sede da guarda", ink, "Fell");
    bar(90, 902, 614, 4, ink);
    mid(
      923,
      39,
      medieval(system) ? "500 moedas de ouro" : "RECOMPENSA   500",
      accent,
      medieval(system) ? "Cinzel" : "Bangers",
    );
  } else if (id === "book") {
    d.paper = "night";
    d.frame = true;
    d.age = 38;
    mid(105, 24, org, light, "Cinzel");
    mid(239, 60, title, light, font);
    mid(439, 142, sign, light, "DM", 314, 240);
    mid(856, 36, actor, light, "Lora");
    mid(950, 20, "V O L U M E     I", light);
  } else if (is("journal", "note")) {
    d.paper = id === "journal" ? "parchment" : "file";
    d.age = 32;
    text(
      75,
      55,
      645,
      33,
      id === "journal" ? (medieval(system) ? "Dia 12  ·  " : "12 de junho  /  ") + title : actor + ",",
      accent,
      font,
    );
    text(75, 151, 643, 25, clue, ink, "Lora");
    if (id === "journal") {
      photo(98, 394, 598, 363);
      text(75, 813, 643, 23, "Não devo contar a ninguém o que vi.", ink, medieval(system) ? "Fell" : "Elite");
    }
    text(420, h - 92, 296, 28, actor, accent, font, "right");
  } else if (is("letter", "crack")) {
    d.paper = "parchment";
    d.age = 42;
    mid(60, 24, org, ink, font);
    mid(392, 31, "Para " + actor, ink, font);
    mid(460, 19, dept, accent, medieval(system) ? "Fell" : "Elite");
  } else if (id === "folder") {
    d.paper = "parchment";
    d.age = 30;
    bar(54, 94, 680, 169, "#fff9e9");
    text(79, 112, 634, 36, title, ink, font);
    text(80, 197, 620, 21, dept, accent, "monospace");
    seal(392, 377, 305, "CONFIDENCIAL", 31);
  } else if (id === "board") {
    d.paper = "night";
    d.age = 16;
    mid(58, 44, title, white, font);
    text(67, 174, 451, 29, clue, "#e6e4d7", "Fell");
    mid(154, 116, sign, light, "DM", 522, 201);
    text(69, 424, 640, 28, "→  " + actor, light, "Fell");
  } else if (id === "paper") {
    d.paper = "file";
    d.age = 26;
    mid(45, 63, "A Gazeta", ink, "Unifraktur");
    bar(42, 150, 710, 6, ink);
    mid(177, 18, "EDIÇÃO 07     /     " + org + "     /     12 DE JUNHO", ink, "monospace");
    bar(42, 216, 710, 2, ink);
    mid(244, 46, title, ink, "Tinos");
    photo(43, 343, 708, 358).filter = "grayscale(1)";
    text(44, 725, 341, 22, clue, ink, "Tinos");
    text(
      410,
      725,
      337,
      22,
      "Segundo " + actor + ", a investigação continua. A equipe retornará ao local ao amanhecer.",
      ink,
      "Tinos",
    );
  } else if (is("web", "wiki")) {
    if (id === "wiki") {
      text(48, 28, 420, 41, "Wikipedia", ink, "Tinos");
      text(488, 48, 268, 17, "Buscar na enciclopédia", muted);
    } else header(org + "   /   Notícias");
    text(44, 126, 707, 44, title, ink, id === "web" ? font : "Tinos");
    bar(44, 226, 700, 2, muted);
    text(
      44,
      248,
      680,
      18,
      id === "web"
        ? "Por " + actor + "    •    hoje, 03h17"
        : "Artigo      Discussão      Ler      Editar      Histórico",
      accent,
    );
    text(44, 322, 392, 23, clue, ink, id === "wiki" ? "Tinos" : "DM");
    photo(472, 319, 276, 263);
    mid(605, 18, dept, muted, "DM", 472, 276);
    text(43, 641, 406, 27, id === "wiki" ? "Referências" : "Leia também", ink, font);
    text(43, 721, 705, 21, "01    " + org + "  —  " + dept, accent);
  } else if (id === "insta") {
    text(44, 22, 384, 46, "Instagram", ink, "Tinos");
    text(47, 110, 689, 24, actor + "    •    " + org, accent);
    photo(0, 163, 794, 710);
    text(40, 888, 681, 34, "♡    ◯    ↗");
    text(42, 957, 697, 23, clue, ink);
  } else if (is("inbox", "email", "explorer")) {
    const explorer = id === "explorer";
    header(explorer ? "▣   Arquivos    /    " + org : "✉   Correio    /    " + org);
    text(
      38,
      130,
      720,
      25,
      explorer
        ? "Este computador    ›    Documentos    ›    Caso 07"
        : id === "email"
          ? title
          : "Caixa de entrada",
      accent,
    );
    if (id === "email") {
      text(38, 202, 700, 21, "De   " + actor + "     •     para mim", muted);
      bar(36, 261, 718, 1, muted);
      text(38, 300, 714, 25, clue);
      text(38, 539, 700, 24, dept, accent, font);
    } else {
      const list = explorer
        ? [title + ".txt", actor + ".jpg", "Relatório.pdf", "Voz_0317.wav"]
        : [title, "Encaminhado · " + dept, "Reunião adiada", "Aviso de segurança"];
      list.forEach((a, i) => {
        const y = 205 + i * (explorer ? 77 : 92);
        bar(29, y, 736, 2, "#d2d4d9");
        text(40, y + 20, 575, 22, (explorer ? "▤    " : "✉    ") + a, ink);
        text(629, y + 21, 119, 18, "0" + (7 - i) + ":17", muted, "monospace");
      });
    }
  } else if (is("chats", "chat")) {
    d.paper = id === "chat" ? "file" : "white";
    bar(0, 0, 794, 164, "#105d50");
    text(48, 62, 685, 39, id === "chats" ? "WhatsApp" : "‹    " + actor, white);
    if (id === "chats") {
      [actor, org, dept, "Contato desconhecido", "Grupo da mesa"].forEach((a, i) => {
        const y = 221 + 207 * i;
        photo(42, y, 117, 117);
        text(193, y, 565, 29, a, ink);
        text(
          193,
          y + 59,
          520,
          22,
          [title, "Localização recebida", "Mensagem apagada", "Áudio  •  0:16", "Vocês estão aí?"][i],
          muted,
        );
        bar(193, y + 166, 564, 2, "#e5e5e5");
      });
    } else {
      ["Você encontrou a pista?", "Sim. E tinha mais uma coisa.", clue, "Apague esta conversa."].forEach(
        (t, i) => {
          const x = i % 2 ? 160 : 38,
            y = [242, 424, 633, 1039][i];
          bar(x, y, 599, i === 2 ? 328 : 135, i % 2 ? "#c3efb6" : white);
          text(x + 27, y + 22, 543, 28, t);
          text(x + 434, y + (i === 2 ? 275 : 87), 138, 18, "03:1" + (i + 3), muted);
        },
      );
      bar(25, 1250, 744, 101, white);
      text(68, 1280, 630, 29, "Mensagem", muted);
    }
  } else if (is("lock", "call", "windows")) {
    d.paper = "night";
    const pc = id === "windows";
    mid(pc ? 94 : 173, pc ? 93 : 124, id === "call" ? "03:17" : "23:17", white, "DM");
    mid(
      pc ? 222 : 374,
      pc ? 31 : 40,
      id === "call" ? "Chamada recebida" : "Quinta-feira, 12 de junho",
      white,
    );
    if (!pc) {
      if (id === "call") {
        photo(238, 514, 318, 319);
        mid(890, 52, actor, white, font);
        bar(57, 1211, 289, 105, "#9b2940");
        bar(447, 1211, 289, 105, "#227650");
        mid(1241, 29, "Recusar", white, "DM", 57, 289);
        mid(1241, 29, "Atender", white, "DM", 447, 289);
      } else {
        bar(46, 715, 702, 273, dark).alpha = 79;
        text(82, 753, 620, 24, org, light, font);
        text(82, 832, 620, 29, title, white);
        mid(1312, 22, "Deslize para desbloquear", white);
      }
    }
  } else if (is("vinyl", "cd")) {
    mid(307, 16, title, id === "cd" ? ink : light, font, 308, 178);
    mid(451, 14, org, id === "cd" ? ink : white, "DM", 303, 188);
  } else if (id === "tape") {
    mid(84, 25, title, ink, font, 132, 530);
    mid(303, 18, "LADO A   •   " + actor, ink, "Elite", 185, 424);
  } else if (id === "usb") {
    text(118, 105, 412, 26, org, white, font);
    text(118, 178, 404, 20, "ARQUIVO    /    07", white, "monospace");
  } else if (is("key", "flatkey", "fob")) {
    mid(311, 23, "07     /     " + dept, ink, font);
  }
  return d;
}

function path(c, points, fill, stroke, width = 1) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function disk(c, x, y, r, fill, stroke, width = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function gradient(c, x, y, u, v, ...colors) {
  const a = c.createLinearGradient(x, y, u, v);
  colors.forEach((color, i) => a.addColorStop(i / (colors.length - 1), color));
  return a;
}
export function decorate(c, d) {
  if (!d.kind || photograph(c, d)) return;
  const [, , , , , font, accent, dark, light, sign] = themes[d.system];
  const id = d.kind,
    h = d.h;
  const metal = gradient(c, 0, 56, 0, 235, "#584334", "#ffebac", "#ae8958", "#fbdb90", "#795639");
  const silver = gradient(c, 0, 52, 0, 240, "#363642", "#eeeef4", "#939198", "#d3d4d6", "#545461");
  function box(x, y, w, h, fill, r = 0) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
  }
  c.save();
  if (id === "tablet") {
    box(0, 0, 794, h, gradient(c, 0, 0, 794, h, "#4b463f", "#272521", "#46443c"));
    c.strokeStyle = "#baa68887";
    c.lineWidth = 3;
    c.strokeRect(32, 32, 730, h - 64);
    c.strokeRect(41, 41, 712, h - 82);
    for (const x of [0, 794]) {
      c.save();
      c.translate(x, 0);
      c.scale(x ? -1 : 1, 1);
      path(
        c,
        [
          [0, 117],
          [68, 160],
          [46, 190],
          [120, 250],
          [134, 310],
          [130, 257],
          [55, 187],
          [77, 158],
        ],
        "#171411ba",
      );
      c.restore();
    }
  }
  if (id === "chart") {
    c.strokeStyle = "#533216";
    c.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.moveTo(50, 136 + k * 6);
      c.bezierCurveTo(238, 93 + k * 9, 106, 284, 385 + k * 7, 260);
      c.bezierCurveTo(510, 244, 370 + k * 8, 370, 744, 409 + k * 6);
      c.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const x = 196 + (i % 10) * 26 + (i > 9 ? 10 : 0),
        y = 174 + Math.sin(i % 10) * 12 + (i > 9 ? 24 : 0);
      path(
        c,
        [
          [x - 21, y],
          [x, y - 33],
          [x + 23, y],
        ],
        "#dac094",
        "#5c4128",
        1.4,
      );
      path(
        c,
        [
          [x, y - 33],
          [x + 23, y],
          [x + 8, y - 8],
        ],
        "#62421d99",
      );
    }
    for (let i = 0; i < 34; i++) {
      const x = 424 + (i % 9) * 27 + Math.cos(i * 12) * 9,
        y = 546 + Math.sin(i * 9) * 8 - Math.floor(i / 9) * 13;
      path(
        c,
        [
          [x - 6, y],
          [x, y - 19],
          [x + 6, y],
        ],
        "#514223",
      );
    }
    c.beginPath();
    c.moveTo(174, 418);
    c.bezierCurveTo(189, 294, 327, 461, 393, 376);
    c.bezierCurveTo(466, 279, 523, 376, 566, 239);
    c.setLineDash([10, 8]);
    c.strokeStyle = "#99302a";
    c.lineWidth = 4;
    c.stroke();
    c.setLineDash([]);
    disk(c, 174, 418, 8, "#6d291a", "#ebcb8c", 3);
    c.translate(667, 111);
    for (const r of [38, 42]) disk(c, 0, 0, r, null, "#57331e", 1.5);
    for (let k = 0; k < 8; k++) {
      path(
        c,
        [
          [-8, 0],
          [0, k % 2 ? -27 : -53],
          [8, 0],
        ],
        k % 2 ? "#9d5937" : "#49291d",
      );
      c.rotate(Math.PI / 4);
    }
    disk(c, 0, 0, 7, "#f5ddae");
    c.restore();
    c.save();
  }
  if (["lock", "windows", "call", "bank", "book"].includes(id)) {
    box(0, 0, 794, h, gradient(c, 0, 0, 794, h, dark, accent, dark));
    if (id !== "book")
      for (let j = 0; j < 18; j++) disk(c, 623, h * 0.7, 140 + j * 26, null, light + "29", 2);
    if (id === "bank") {
      box(59, 171, 106, 78, metal, 13);
      box(91, 172, 3, 77, "#7b5f38");
      box(128, 172, 3, 77, "#7b5f38");
      box(58, 209, 108, 2, "#7b5f38");
    }
    if (id === "book") {
      box(21, 0, 39, h, gradient(c, 21, 0, 60, 0, "#0006", "#fff3", "#0006"));
      c.strokeStyle = light;
      c.lineWidth = 4;
      c.strokeRect(71, 51, 674, h - 102);
      c.lineWidth = 1.5;
      c.strokeRect(79, 59, 658, h - 118);
      for (const x of [79, 737])
        for (const y of [59, h - 59]) {
          c.save();
          c.translate(x, y);
          c.scale(x === 79 ? 1 : -1, y === 59 ? 1 : -1);
          path(
            c,
            [
              [0, 94],
              [19, 42],
              [40, 40],
              [42, 19],
              [94, 0],
            ],
            null,
            light,
            2,
          );
          disk(c, 17, 17, 8, light);
          c.restore();
        }
      for (const r of [154, 162, 179]) disk(c, 397, 570, r, null, light + "aa", 2);
    }
  }
  if (["open", "spread", "album"].includes(id))
    box(366, 0, 62, h, gradient(c, 366, 0, 428, 0, "#0000", "#482f2466", "#0000"));
  if (id === "journal") for (let y = 92; y < h; y += 36) box(32, y, 720, 1, "#936e4845");
  if (id === "folder") {
    box(0, 0, 794, 58, "#ac8351");
    box(34, 22, 719, 33, "#fffce8");
    path(
      c,
      [
        [0, 0],
        [246, 0],
        [289, 52],
        [794, 52],
        [794, 69],
        [0, 69],
      ],
      "#e0bb76",
    );
    box(0, 531, 794, 3, "#ad845a");
  }
  if (id === "letter" || id === "crack") {
    c.shadowOffsetY = 6;
    c.shadowBlur = 12;
    c.shadowColor = "#3213006b";
    for (const y of [0, h])
      path(
        c,
        [
          [0, y],
          [397, 275],
          [794, y],
        ],
        null,
        "#825d41",
        3,
      );
    path(
      c,
      [
        [0, 0],
        [397, 296],
        [794, 0],
      ],
      "#f8e7c235",
      "#846341",
      3,
    );
    const wax = gradient(c, 347, 200, 473, 352, "#ffc9a9", accent, "#631219", accent, "#410809");
    c.beginPath();
    for (let j = 0; j < 150; j++) {
      const a = (j * Math.PI) / 75,
        r = 82 + 4 * Math.cos(7 * a) + 3 * Math.sin(13 * a) + 5 * Math.sin(3 * a);
      c.lineTo(397 + r * Math.sin(a), 277 + r * Math.cos(a));
    }
    c.closePath();
    c.fillStyle = wax;
    c.fill();
    c.shadowOffsetY = 2;
    c.shadowBlur = 4;
    disk(c, 397, 277, 71, null, "#fff0b862", 3);
    disk(c, 397, 277, 65, gradient(c, 337, 209, 443, 320, "#410809", accent, "#9e392b"), "#39080599", 6);
    disk(c, 397, 277, 52, null, "#ffce9577", 3);
    c.font = "54px serif";
    c.fillStyle = light;
    c.textAlign = "center";
    c.fillText(sign, 397, 297);
    if (id === "crack")
      path(
        c,
        [
          [407, 196],
          [388, 253],
          [411, 258],
          [388, 281],
          [398, 291],
          [380, 356],
        ],
        null,
        "#2e110e",
        6,
      );
  }
  if (id === "board") {
    box(0, 0, 794, h, "#764b29");
    box(17, 17, 760, h - 34, "#15342b");
    box(565, h - 32, 85, 11, "#f8ecd2");
    box(17, h - 19, 760, 5, "#c28956");
  }
  if (id === "bracelet") {
    for (let j = 0; j < 3; j++) disk(c, 49, 39 + j * 42, 11, "#c0bebb");
    box(87, 0, 11, h, accent);
    box(662, 0, 12, h, accent);
    disk(c, 733, 79, 27, dark);
    disk(c, 733, 79, 11, light);
  }
  if (["flatkey", "key", "fob", "usb", "tape", "vinyl", "cd"].includes(id)) {
    box(0, 0, 794, h, gradient(c, 0, 0, 794, h, "#e3ded4", "#b7a998"));
    tabletop(c, h);
    c.shadowColor = "#17122395";
    c.shadowBlur = 13;
    c.shadowOffsetY = 11;
    if (id === "key") {
      disk(c, 167, 145, 70, null, metal, 25);
      box(231, 127, 416, 34, metal, 10);
      box(269, 111, 16, 68, metal, 3);
      box(293, 111, 16, 68, metal, 3);
      path(
        c,
        [
          [539, 153],
          [539, 221],
          [571, 221],
          [571, 198],
          [582, 198],
          [582, 221],
          [636, 221],
          [636, 172],
          [611, 172],
          [611, 151],
        ],
        metal,
      );
    } else if (id === "flatkey") {
      path(
        c,
        [
          [109, 42],
          [247, 42],
          [299, 101],
          [647, 101],
          [703, 146],
          [654, 189],
          [613, 169],
          [588, 191],
          [568, 166],
          [540, 190],
          [507, 160],
          [466, 186],
          [297, 186],
          [246, 236],
          [109, 236],
          [62, 187],
          [62, 88],
        ],
        silver,
      );
      disk(c, 135, 143, 33, "#a39785", "#55545b", 4);
      box(282, 119, 361, 9, "#676671", 4);
    } else if (id === "fob") {
      box(216, 46, 502, 191, silver, 84);
      box(226, 56, 482, 171, dark, 80);
      disk(c, 198, 143, 78, null, silver, 14);
      disk(c, 398, 142, 62, accent);
      c.fillStyle = light;
      c.font = "62px serif";
      c.textAlign = "center";
      c.fillText(sign, 398, 166);
      for (const j of [0, 1, 2]) box(538 + j * 37, 113, 18, 59, light, 6);
    } else if (id === "usb") {
      box(71, 78, 265, 166, silver, 7);
      box(112, 101, 55, 36, dark);
      box(112, 182, 55, 36, dark);
      box(221, 38, 502, 246, dark, 43);
      box(237, 60, 14, 202, accent, 7);
      disk(c, 676, 213, 10, light);
    } else if (id === "tape") {
      box(14, 14, 766, 474, dark, 27);
      box(47, 56, 700, 350, "#eee3c8", 20);
      box(47, 152, 700, 30, accent);
      box(114, 190, 566, 145, "#211e23", 64);
      for (const x of [204, 590]) {
        disk(c, x, 261, 59, null, "#a39f90", 5);
        disk(c, x, 261, 37, "#eee3c8");
        disk(c, x, 261, 19, "#151616");
      }
      box(316, 230, 162, 61, "#936742", 5);
    } else {
      const cd = id === "cd";
      const rainbow = c.createConicGradient(0, 397, 397);
      ["#b1adc6", "#fae8ae", "#a5e9f8", "#c9c7cb", "#fafafa", "#96b6bb", "#ffa6a6", "#b1adc6"].forEach(
        (v, i) => rainbow.addColorStop(i / 7, v),
      );
      disk(c, 397, 397, 385, cd ? rainbow : "#19171b");
      c.shadowColor = "transparent";
      for (let i = 147; i < 383; i += 4) disk(c, 397, 397, i, null, cd ? "#ffffff44" : "#ffffff18");
      if (!cd) disk(c, 397, 397, 159, accent);
      disk(c, 397, 397, cd ? 37 : 13, "#bcb4a7", "#4d4748", 3);
    }
  }
  c.restore();
}
export function finish(c, d) {
  c.save();
  const h = d.h || 1123;
  if (d.kind && !(hasPhoto(d) && d.real !== false)) surface(c, d);
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (d.mark === "fold") {
    c.save();
    c.translate(397, h / 2);
    c.rotate(-0.19);
    const g = gradient(c, -67, 0, 81, 0, "#09050600", "#130b0766", "#fff9", "#fefcee00");
    c.fillStyle = g;
    c.fillRect(-67, -h, 148, 2 * h);
    path(
      c,
      [
        [3, -h],
        [0, -20],
        [3, h],
      ],
      null,
      "#fff9",
      2,
    );
    c.restore();
  }
  // Contornos determinísticos para que a prévia e a exportação tenham os mesmos rasgos.
  if (["burnt", "both"].includes(d.mark)) {
    for (const [x, y, r] of [
      [-12, h * 0.21, 87],
      [797, h * 0.92, 113],
      [210, h + 18, 57],
      [739, -13, 88],
    ]) {
      const ring = [];
      let drift = 0;
      for (let j = 0; j < 224; j++) {
        const t = (j * Math.PI) / 112;
        drift = 0.81 * drift + (rand() - 0.5) * 0.14;
        const a = r * (1 + 0.13 * Math.sin(7 * t) + 0.06 * Math.cos(17 * t) + drift);
        ring.push([Math.cos(t) * a, Math.sin(t) * a]);
      }
      const edge = (scale) => ring.map(([u, v]) => [x + u * scale, y + v * scale]);
      c.save();
      c.shadowColor = "#632300b0";
      c.shadowBlur = 42;
      path(c, edge(1.34), "#8f4d1545");
      c.shadowBlur = 17;
      path(c, edge(1.17), "#73341488");
      path(c, edge(1.06), "#461b09");
      c.shadowBlur = 0;
      path(c, edge(1), "#20130f", "#341607", 4);
      for (let i = 0; i < 150; i++) {
        const [u, v] = ring[(i * 11) % ring.length],
          s = 1 + rand() * 0.45;
        disk(c, x + u * s, y + v * s, rand() * 2.4, "#32160699");
      }
      c.globalCompositeOperation = "destination-out";
      path(c, edge(0.86), "#000");
      c.restore();
    }
  }
  if (["bloody", "both"].includes(d.mark)) {
    c.save();
    for (let i = 0; i < 260; i++) {
      const k = rand() ** 1.3;
      const x = 141 + k * 425 + (rand() - 0.5) * 206,
        y = h * 0.68 - k * 275 + (rand() - 0.5) * 212;
      const a = (1.1 + rand() ** 8 * 24) * (1 - k * 0.74);
      c.save();
      c.translate(x, y);
      c.rotate(-0.54 + (rand() - 0.5) * 0.8);
      c.scale(1 + rand() * 1.4, 1);
      const points = Array.from({ length: 24 }, (_, j) => {
        const rad = a * (0.78 + rand() ** 5 * 0.46);
        return [Math.cos((j * Math.PI) / 12) * rad, Math.sin((j * Math.PI) / 12) * rad];
      });
      path(c, points, i % 4 ? "#680608de" : "#380104ee", "#3d0404ab", 0.55);
      c.restore();
    }
    c.restore();
  }
  if (props.includes(d.kind)) {
    c.fillStyle = "#17141df2";
    c.fillRect(0, h - 30, 794, 30);
    c.fillStyle = "#fff";
    c.font = "bold 16px monospace";
    c.textAlign = "center";
    c.fillText("HUBPG    /    DOCUMENTO FICTÍCIO DE RPG    /    SEM VALIDADE", 397, h - 9);
  }
  c.restore();
}
