// As mesmas camadas de iluminação e textura são usadas na galeria, na mesa e na impressão.
const textures = new Map();
let loading;
export function loadMaterials() {
  return (loading ??= Promise.allSettled(
    ["brown_leather", "grey_plaster_02", "metal_plate", "plywood"].map(async (name) => {
      const img = new Image();
      img.src = "assets/materiais/" + name + ".webp";
      await img.decode();
      textures.set(name, img);
    }),
  ));
}
function grain(c, h, name, alpha, mode = "overlay") {
  const img = textures.get(name);
  if (!img) return;
  c.save();
  c.globalCompositeOperation = mode;
  c.globalAlpha = alpha;
  c.drawImage(img, 0, 0, 794, h);
  c.restore();
}
export function tabletop(c, h) {
  c.fillStyle = "#dbb688";
  c.fillRect(0, 0, 794, h);
  grain(c, h, "plywood", 0.88, "multiply");
  grain(c, h, "plywood", 0.55, "screen");
}
function ramp(c, x, y, u, v, ...colors) {
  const g = c.createLinearGradient(x, y, u, v);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function fill(c, h, color) {
  c.fillStyle = color;
  c.fillRect(0, 0, 794, h);
}
function bevel(c, h, depth) {
  for (const [x, y, u, v] of [
    [0, 0, depth, 0],
    [0, 0, 0, depth],
    [794, 0, 794 - depth, 0],
    [0, h, 0, h - depth],
  ])
    fill(
      c,
      h,
      ramp(c, x, y, u, v, "#180e0899", x || y ? "#170f0929" : "#fffde633", "#28190910", "#261c1100"),
    );
}
function glass(c, h, phone, id) {
  c.beginPath();
  c.roundRect(5, 5, 784, h - 10, phone ? 51 : 11);
  c.strokeStyle = "#101014";
  c.lineWidth = 15;
  c.stroke();
  c.strokeStyle = "#abafb1";
  c.lineWidth = 2;
  c.stroke();
  if (phone) {
    c.fillStyle = "#101014";
    c.beginPath();
    c.roundRect(314, 10, 166, 34, 22);
    c.fill();
    c.fillStyle = "#37373b";
    c.fillRect(350, 23, 84, 5);
    c.fillStyle = "#fff";
    c.font = "bold 18px DM";
    c.fillText(id === "lock" ? "23:17" : "03:17", 70, 42);
    for (let i = 0; i < 4; i++) c.fillRect(658 + 8 * i, 39 - i * 4, 5, 5 + i * 4);
    c.fillRect(701, 29, 31, 14);
    c.fillRect(734, 33, 3, 6);
    c.fillStyle = "#848487";
    c.beginPath();
    c.roundRect(295, h - 34, 204, 8, 4);
    c.fill();
  }
  fill(c, h, ramp(c, 0, 0, 794, h * 0.48, "#ffffff16", "#ffffff03", "#ffffff19", "#ffffff00", "#1313220a"));
}
function hardware(c, id, h) {
  if (id === "tape") {
    for (const x of [38, 756])
      for (const y of [38, 463]) {
        c.beginPath();
        c.arc(x, y, 10, 0, Math.PI * 2);
        c.fillStyle = ramp(c, x - 9, y - 9, x + 8, y + 10, "#454544", "#fff", "#817f79");
        c.fill();
        c.fillStyle = "#272527";
        c.fillRect(x - 6, y - 1, 12, 2);
        c.fillRect(x - 1, y - 6, 2, 12);
      }
    for (const x of [204, 590]) {
      c.save();
      c.translate(x, 261);
      for (let i = 0; i < 6; i++) {
        c.rotate(Math.PI / 3);
        c.fillStyle = "#efece0";
        c.fillRect(-4, 12, 8, 10);
      }
      c.restore();
    }
    c.fillStyle = "#ffffff33";
    for (let x = 237; x < 572; x += 7) c.fillRect(x, 450, 3, 21);
  }
  if (id === "vinyl" || id === "cd") {
    c.beginPath();
    c.arc(397, 397, 383, 0, 2 * Math.PI);
    c.arc(397, 397, 151, 0, 2 * Math.PI, true);
    c.clip();
    const g = c.createConicGradient(0.4, 397, 397);
    for (let i = 0; i < 4; i++) {
      g.addColorStop(i * 0.25, "#ffffff00");
      g.addColorStop(i * 0.25 + 0.06, "#ffffff04");
      g.addColorStop(i * 0.25 + 0.102, "#ffffff55");
      g.addColorStop(i * 0.25 + 0.115, "#ffffff16");
      g.addColorStop(i * 0.25 + 0.15, "#ffffff00");
    }
    fill(c, h, g);
    c.strokeStyle = "#0f0a137f";
    for (const r of [198, 254, 308, 369, 380]) {
      c.beginPath();
      c.arc(397, 397, r, 0, 2 * Math.PI);
      c.stroke();
    }
  } else {
    grain(c, h, "metal_plate", 0.42, "soft-light");
    grain(c, h, "metal_plate", 0.24, "screen");
    fill(c, h, ramp(c, 165, 0, 482, h, "#fff0", "#fff3", "#fff0", "#321c140d"));
  }
}
export function surface(c, d) {
  const { kind: id, h } = d;
  c.save();
  if (["chat", "chats", "lock", "call"].includes(id)) glass(c, h, true, id);
  else if (["inbox", "email", "windows", "explorer", "wiki", "web", "insta"].includes(id)) glass(c, h, false);
  else if (["flatkey", "key", "fob", "usb", "tape", "vinyl", "cd"].includes(id)) hardware(c, id, h);
  else if (["pass", "bank", "driver", "id", "vote", "bracelet"].includes(id)) {
    fill(c, h, ramp(c, 33, 0, 740, h * 0.78, "#fff1", "#fff0", "#ffffff38", "#fff0", "#14172119", "#fff1"));
    bevel(c, h, 10);
  } else if (id === "book" || id === "job") {
    grain(c, h, "brown_leather", 0.82);
    grain(c, h, "brown_leather", 0.38, "screen");
    bevel(c, h, 21);
  } else {
    const stone = id === "tablet" || id === "board",
      photo = ["fold", "instant", "bloody", "burnt", "both"].includes(id);
    grain(c, h, "grey_plaster_02", stone ? 1 : photo ? 0.12 : 0.46);
    if (stone) grain(c, h, "grey_plaster_02", 0.3, "multiply");
    if (id === "edict" || id === "chart") {
      for (const y of [0, h])
        fill(
          c,
          h,
          ramp(c, 0, y, 0, y ? y - 83 : 83, "#4c2101b8", "#ebb67339", "#fff2cb61", "#4b220d31", "#0000"),
        );
    }
    if (["spread", "open", "album"].includes(id)) {
      fill(
        c,
        h,
        ramp(c, 190, 0, 604, 0, "#fff0", "#fff3", "#361d1018", "#1d0e0745", "#5e361e0f", "#fff2", "#fff0"),
      );
    }
    if (photo) fill(c, h, ramp(c, 90, 0, 770, h, "#ffffff19", "#ffffff00", "#ffffff0c", "#00000008"));
    bevel(c, h, stone ? 23 : photo ? 4 : 9);
  }
  c.restore();
}
