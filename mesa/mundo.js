import { $, area, notice, data, escape as e, bitmap, readFile, form, options, uid } from "./base.js?v=17";
import { gm, view, sync } from "./sala.js?v=17";
const initial = () => ({ date: "1462-09-03T18:00", map: "", places: [], rep: [] });
function phase(day) {
  const period = 29.53059;
  const i = Math.round(((day - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / period) * 8);
  return [
    "🌑 Nova",
    "🌒 Crescente",
    "🌓 Quarto crescente",
    "🌔 Gibosa crescente",
    "🌕 Cheia",
    "🌖 Gibosa minguante",
    "🌗 Quarto minguante",
    "🌘 Minguante",
  ][((i % 8) + 8) % 8];
}
export function world() {
  const master = gm(),
    w = master ? (data.world ??= initial()) : view().world || initial();
  const date = new Date(w.date + "Z");
  function commit() {
    sync();
    world();
  }
  area.innerHTML = `<article class="arte"><small>Calendário do mundo</small><h2>${date.toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short", timeZone: "UTC" })}</h2><strong>${phase(+date)}</strong>
 ${master ? '<div class="botoes"><input type="datetime-local" min="0001-01-01T00:00" max="9999-12-31T23:59" id="fictionDate" value="' + e(w.date) + '"><button class="mini" data-hour="1">+1 hora</button><button class="mini" data-hour="8">+8 horas</button><button class="mini" data-hour="24">Avançar dia</button></div>' : ""}</article>
 <article><h2>Mapa-múndi</h2>${master ? "<label>Imagem do mundo" + readFile + "</label><small>Toque no mapa para criar um destino.</small>" : ""}
 <div id="worldMap">${/^data:image\/webp;base64,/.test(w.map) ? '<img alt="Mapa do mundo" src="' + e(w.map) + '">' : "<span>✥</span>"}</div>
 <div id="places" class="botoes"></div><div id="where"></div></article>
 <article><h2>Reputação</h2>${master ? '<form class="botoes" id="newRep"><select name="kind"><option>Facção</option><option>NPC</option></select><input name="name" maxlength="75" required placeholder="Nome"><button class="btn">Adicionar</button></form>' : ""}<div id="rep"></div></article>`;
  const map = $("#worldMap");
  for (const p of w.places) {
    const pin = document.createElement("button");
    pin.title = p.name;
    pin.textContent = "✦";
    pin.style.left = p.x + "%";
    pin.style.top = p.y + "%";
    map.append(pin);
    const b = document.createElement("button");
    b.className = "mini";
    b.textContent = p.name;
    $("#places").append(b);
    pin.onclick = b.onclick = (ev) => {
      ev.stopPropagation();
      const out = $("#where");
      out.innerHTML = "<h3>" + e(p.name) + "</h3><p>" + e(p.note) + "</p>";
      if (master) {
        out.insertAdjacentHTML(
          "beforeend",
          '<button class="mini">Editar</button> <button class="mini">Remover</button>',
        );
        out.querySelector("button").onclick = () => {
          p.name = prompt("Localidade", p.name) || p.name;
          p.note = prompt("Descrição", p.note) ?? p.note;
          commit();
        };
        out.lastChild.onclick = () => {
          if (confirm("Remover localidade?")) {
            w.places.splice(w.places.indexOf(p), 1);
            commit();
          }
        };
      }
    };
  }
  for (const r of w.rep) {
    const row = document.createElement("div");
    row.className = "item linha";
    row.innerHTML =
      "<span>" +
      e(r.kind + " · " + r.name) +
      "</span><strong>" +
      e(r.n + " · " + (r.n >= 5 ? "Aliado" : r.n <= -5 ? "Hostil" : "Neutro")) +
      "</strong>";
    if (master)
      for (const n of [-1, 1, 0]) {
        const b = document.createElement("button");
        b.className = "mini";
        b.textContent = n === 1 ? "+1" : n ? "−1" : "Remover";
        b.onclick = () => {
          if (n) r.n = Math.max(-10, Math.min(10, r.n + n));
          else if (confirm("Remover reputação?")) w.rep.splice(w.rep.indexOf(r), 1);
          commit();
        };
        row.append(b);
      }
    $("#rep").append(row);
  }
  if (!master) return;
  $("#fictionDate").onchange = (ev) => {
    if (ev.target.checkValidity() && ev.target.value) {
      w.date = ev.target.value;
      commit();
    }
  };
  area.querySelectorAll("[data-hour]").forEach(
    (b) =>
      (b.onclick = () => {
        date.setUTCHours(date.getUTCHours() + Number(b.dataset.hour));
        if (date.getUTCFullYear() > 9999) return;
        w.date = date.toISOString().slice(0, 16);
        commit();
      }),
  );
  $("#area input[type=file]").onchange = async (ev) => {
    try {
      const cv = await bitmap(ev.target.files[0], 1450);
      const src = cv.toDataURL("image/webp", 0.8);
      if (src.length > 1300000) throw Error("Use um mapa menor.");
      w.map = src;
      commit();
    } catch (err) {
      notice(err.message);
    }
  };
  map.onclick = (ev) => {
    const box = map.getBoundingClientRect(),
      name = prompt("Nome da localidade");
    if (!name) return;
    w.places.push({
      name,
      note: prompt("Descrição") || "",
      x: (100 * (ev.clientX - box.left)) / box.width,
      y: (100 * (ev.clientY - box.top)) / box.height,
    });
    commit();
  };
  form("#newRep", (v) => {
    w.rep.push({ ...v, n: 0 });
    commit();
  });
}
let previous;
addEventListener("mesa-refresh", () => {
  if (!gm() && $("#worldMap")) {
    const now = JSON.stringify(view().world);
    if (previous !== now) {
      previous = now;
      world();
    }
  }
});
