// Enquadramentos em frações da foto original para não perder o recorte entre a galeria e o PDF.
const files = {
  key: "key",
  flatkey: "flatkey",
  fob: "fob",
  tape: "tape",
  usb: "usb",
  vinyl: "vinyl",
  cd: "cd",
  letter: "letter",
  crack: "letter",
  board: "board",
  open: "open",
  folder: "folder",
  book: "book",
  journal: "journal",
  spread: "spread",
  album: "open",
  instant: "instant",
  bloody: "instant",
  burnt: "instant",
  both: "instant",
  wanted: "parchment",
  chart: "parchment",
  edict: "parchment",
  note: "parchment",
};
const stock = new Map();
let loading;
export function loadPhotos() {
  return (loading ??= Promise.allSettled(
    [...new Set(Object.values(files))].map(async (name) => {
      const img = new Image();
      img.src = "assets/objetos/" + name + ".webp";
      await img.decode();
      stock.set(name, img);
    }),
  ));
}
export function hasPhoto(d) {
  return stock.has(files[d.kind]);
}
export function photoCredit(d) {
  return hasPhoto(d) && d.real !== false
    ? files[d.kind] + ".webp · https://felipevalbonetti.github.io/hubpg/assets/objetos/creditos.txt"
    : "";
}
export function photograph(c, d) {
  if (!hasPhoto(d) || d.real === false) return false;
  const { h, kind: id } = d;
  const name = files[id],
    im = stock.get(name);
  const { width: w, height: t } = im;
  const photo = (x = 0, y = 0, b = 794, a = h, sx = 0, sy = 0, sw = 1, sh = 1) =>
    c.drawImage(im, w * sx, t * sy, w * sw, t * sh, x, y, b, a);
  function label(x, y, b, a, color = "#f3e8cf") {
    c.save();
    c.fillStyle = color;
    c.shadowColor = "#09050255";
    c.shadowBlur = 4;
    c.shadowOffsetY = 2;
    c.fillRect(x, y, b, a);
    c.restore();
  }
  c.save();
  c.imageSmoothingQuality = "high";
  if (name === "parchment") {
    c.globalCompositeOperation = "multiply";
    c.globalAlpha = 0.61;
    photo(0, 0, 794, h, 0.06, 0.04, 0.79, 0.91);
    c.restore();
    return false; // traçado do mapa e molduras são impressos sobre o papel
  }
  c.translate(397, h / 2);
  const scale = (d.fotoZoom || 100) / 100;
  c.scale(scale, scale);
  c.translate(-397, -h / 2);
  switch (name) {
    case "key":
      photo(0, 0, 794, 291);
      label(0, 291, 794, h - 291);
      break;
    case "flatkey":
      c.fillStyle = "#fff";
      c.fillRect(0, 0, 794, h);
      photo(224, 0, 346, 310);
      label(0, 300, 794, h - 300);
      break;
    case "fob":
      photo(0, 0, 794, 296, 0.045, 0.254, 0.91, 0.529);
      label(0, 296, 794, h - 296);
      break;
    case "usb":
      photo();
      break;
    case "tape":
      photo(0, 0, 794, h, 0.08, 0.117, 0.85, 0.786);
      label(120, 71, 554, 65);
      label(181, 294, 432, 45);
      break;
    case "cd":
    case "vinyl":
      photo();
      c.beginPath();
      c.arc(397, 397, 132, 0, Math.PI * 2);
      c.fillStyle = id === "cd" ? "#dfdedd" : "#4e202b";
      c.fill();
      c.beginPath();
      c.arc(397, 397, id === "cd" ? 39 : 11, 0, Math.PI * 2);
      c.fillStyle = "#b5afab";
      c.fill();
      break;
    case "letter":
      photo(0, 0, 794, h, 0.122, 0.15, 0.771, 0.661);
      if (id === "crack") {
        c.strokeStyle = "#341409";
        c.lineWidth = 5;
        c.stroke(new Path2D("M412 249 L389 282 L404 290 L384 308 L397 312 L382 351"));
      }
      break;
    case "board":
      photo(0, 0, 794, h, 0.02, 0.125, 0.96, 0.825);
      c.fillStyle = "#08121aaa";
      c.fillRect(0, 0, 794, h);
      break;
    case "book":
      photo(0, 0, 794, h, 0.055, 0.035, 0.88, 0.896);
      c.fillStyle = "#18090075";
      c.fillRect(0, 0, 794, h);
      break;
    case "instant":
      photo();
      label(39, 38, 716, 715, "#26221e");
      break;
    case "journal":
      photo(0, 0, 794, h, 0.485, 0.082, 0.43, 0.81);
      break;
    case "folder":
      photo(0, 0, 794, h, 0.043, 0.027, 0.93, 0.943);
      break;
    case "open":
      c.translate(397, h / 2);
      c.rotate(-0.182);
      c.translate(-397, -h / 2);
      photo(-95, -117, 984, h + 226);
      break;
    default:
      photo();
  }
  c.restore();
  if (d.age) {
    const shade = c.createRadialGradient(397, h / 2, 0, 397, h / 2, Math.hypot(397, h / 2));
    shade.addColorStop(0.25, "#77360700");
    shade.addColorStop(1, "#50220ad9");
    c.save();
    c.globalAlpha = d.age / 100;
    c.fillStyle = shade;
    c.fillRect(0, 0, 794, h);
    c.restore();
  }
  if (d.frame) {
    c.save();
    c.strokeStyle = "#cca664ab";
    c.lineWidth = 3;
    c.strokeRect(24, 24, 746, h - 48);
    c.restore();
  }
  return true;
}
