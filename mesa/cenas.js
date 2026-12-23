import { $, area, notice, escape as e, bitmap, readFile, uid, options, get, put, suffix } from "./base.js";
import { gm, transmit, roomOpen } from "./sala.js?v=13";
const tracks = {
  "": "Sem música",
  suspense: "Suspense",
  combate: "Combate",
  floresta: "Floresta",
  chuva: "Chuva",
};
const key = "cenas" + suffix;
let closeScene;
function display(s) {
  if (
    !s ||
    typeof s.text !== "string" ||
    s.text.length > 4000 ||
    typeof s.name !== "string" ||
    !Object.hasOwn(tracks, s.track)
  )
    return;
  closeScene?.();
  const box = document.createElement("dialog"),
    npc = s.type === "npc";
  box.className = "scene " + (npc ? "speaker" : "");
  box.innerHTML = `<button class="mini exit" aria-label="Fechar cena">×</button><div class="frame"><small>${npc ? "Diálogo" : "Prólogo"}</small><h2>${e(s.name)}</h2><p></p><div class="botoes"><button class="mini skip">Mostrar tudo</button></div></div>`;
  if (/^data:image\/(webp|jpeg|png);base64,[a-z0-9+/=]+$/i.test(s.src)) {
    const img = new Image();
    img.src = s.src;
    img.alt = s.name;
    box.prepend(img);
  }
  document.body.append(box);
  box.showModal();
  const text = box.querySelector("p"),
    skip = box.querySelector(".skip"),
    chars = Array.from(s.text);
  let i = 0,
    timer,
    audio;
  const finish = () => {
    clearInterval(timer);
    text.textContent = s.text;
    skip.hidden = true;
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
  else
    timer = setInterval(
      () => {
        text.textContent = chars.slice(0, ++i).join("");
        if (i >= chars.length) finish();
      },
      npc ? 35 : 26,
    );
  skip.onclick = finish;
  box.querySelector(".exit").onclick = () => box.close();
  if (s.track) {
    audio = new Audio("assets/sons/" + s.track + ".mp3?v=mesa13");
    audio.loop = true;
    audio.volume = 0.42;
    audio.controls = true;
    box.querySelector(".botoes").append(audio);
    audio.play().catch(() => notice("Use o controle de áudio para tocar a trilha."));
  }
  box.onclose = () => {
    clearInterval(timer);
    audio?.pause();
    box.remove();
    if (closeScene === close) closeScene = null;
  };
  const close = (closeScene = () => box.close());
}
window.addEventListener("mesa-scene", (ev) => display(ev.detail));
window.addEventListener("mesa-exit", () => closeScene?.());
export async function scenes() {
  const list = (await get(key)) || [];
  if (!gm() || location.hash !== "#cenas") return;
  area.innerHTML = `<article class="arte"><h2>Cenas e diálogos</h2><form id="sceneForm"><div class="campos">
 <label>Formato<select name="type"><option value="intro">Cena de abertura</option><option value="npc">Fala de NPC</option></select></label><label>Título ou nome<input name="name" required maxlength="90"></label>
 <label>Imagem ou retrato${readFile}</label><label>Trilha<select name="track">${options(tracks)}</select></label></div>
 <label>Texto<textarea name="text" required maxlength="4000"></textarea></label>
 <div class="botoes"><button class="btn">Salvar cena</button><button type="button" class="mini" id="previewScene">Prévia</button><button type="reset" class="mini">Limpar</button></div></form></article><article><h2>Roteiro</h2><div id="script"></div></article>`;
  const f = $("#sceneForm");
  let editing;
  async function read() {
    const v = Object.fromEntries(new FormData(f)),
      file = f.querySelector("input[type=file]").files[0];
    v.src = editing?.src || "";
    v.id = editing?.id || uid();
    if (file) {
      const cv = await bitmap(file, v.type === "npc" ? 700 : 1440);
      v.src = cv.toDataURL("image/webp", 0.86);
      if (v.src.length > 1800000) v.src = cv.toDataURL("image/webp", 0.65);
    }
    if (v.src.length > 2000000) throw Error("Escolha uma imagem menor.");
    return v;
  }
  f.onreset = () => {
    editing = null;
  };
  $("#previewScene").onclick = async () => {
    if (f.reportValidity())
      try {
        display(await read());
      } catch (err) {
        notice(err.message);
      }
  };
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    try {
      const v = await read();
      if (editing) Object.assign(editing, v);
      else list.push(v);
      await put(key, list);
      f.reset();
      draw();
    } catch (err) {
      notice(err.message);
    }
  };
  function draw() {
    $("#script").innerHTML = list.length ? "" : "<p>Salve uma cena para apresentar à mesa.</p>";
    for (const s of list) {
      const row = document.createElement("div");
      row.className = "linha item";
      row.innerHTML =
        "<strong>" +
        e(s.name) +
        '</strong><div class="botoes"><button class="btn">Apresentar</button><button class="mini">Editar</button><button class="mini">Excluir</button></div>';
      const [play, edit, del] = row.querySelectorAll("button");
      play.onclick = () => {
        if (roomOpen()) transmit("scene", s);
        display(s);
      };
      edit.onclick = () => {
        f.reset();
        editing = s;
        for (const k of ["name", "type", "track", "text"]) f.elements.namedItem(k).value = s[k];
        f.scrollIntoView();
      };
      del.onclick = async () => {
        if (confirm("Excluir a cena?")) {
          if (editing === s) f.reset();
          list.splice(list.indexOf(s), 1);
          await put(key, list);
          draw();
        }
      };
      $("#script").append(row);
    }
  }
  draw();
}
