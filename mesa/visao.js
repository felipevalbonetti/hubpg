export let W = 24,
  H = 16;
export const S = 40;
export function setSize(mult) {
  const n = [1, 2, 3].includes(mult) ? mult : 1;
  W = 24 * n;
  H = 16 * n;
}
const x = (i) => i % W,
  y = (i) => Math.floor(i / W);
export const distance = (a, b) => Math.hypot(x(a) - x(b), y(a) - y(b));
export const blocked = (board, i) => !!board.fog[i] || ["wall", "locked", "door"].includes(board.tiles[i]);

// Percorre as bordas cruzadas pelo raio entre os centros das casas.
// Um canto encostado numa parede também interrompe o movimento e a visão.
export function clearLine(board, a, b, sight = false) {
  const dx = x(b) - x(a),
    dy = y(b) - y(a),
    sx = Math.sign(dx),
    sy = Math.sign(dy) * W;
  let i = a,
    nx = 1,
    ny = 1;
  while (i !== b) {
    const delta = nx * Math.abs(dy) - ny * Math.abs(dx);
    if (!delta && (blocked(board, i + sx) || blocked(board, i + sy))) return false;
    if (delta <= 0) {
      i += sx;
      nx += 2;
    }
    if (delta >= 0) {
      i += sy;
      ny += 2;
    }
    if (blocked(board, i) && !(sight && i === b)) return false;
  }
  return true;
}
export function vision(board, owner) {
  const origins = board.pieces.filter(
    (p) => (board.individual ? p.owner === owner : p.owner !== "gm") && !blocked(board, p.pos),
  );
  const visible = new Set();
  for (let i = 0; i < W * H; i++) {
    if (board.fog[i]) continue;
    if (
      (!board.individual && !board.party) ||
      origins.some((p) => distance(i, p.pos) <= (board.radius || 8) && clearLine(board, p.pos, i, true))
    )
      visible.add(i);
  }
  return visible;
}
export function ruler(ctx, measure, unit) {
  const { a, b, mode } = measure,
    dx = x(b) - x(a),
    dy = y(b) - y(a),
    r = distance(a, b) * S,
    angle = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(x(a) * S + 20, y(a) * S + 20);
  ctx.strokeStyle = "#ffe5a1";
  ctx.fillStyle = "#ffc45c44";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (mode === "area") ctx.arc(0, 0, r, 0, Math.PI * 2);
  if (mode === "cone") {
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, angle - Math.PI / 6, angle + Math.PI / 6);
    ctx.closePath();
  }
  if (mode === "square")
    ctx.rect(
      Math.min(0, dx) * S - 20,
      Math.min(0, dy) * S - 20,
      (Math.abs(dx) + 1) * S,
      (Math.abs(dy) + 1) * S,
    );
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(dx * S, dy * S);
  ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.restore();
  const fmt = (v) => (unit * v).toLocaleString("pt-BR", { maximumFractionDigits: 2 }) + " m";
  return mode === "square"
    ? fmt(Math.abs(dx) + 1) + " × " + fmt(Math.abs(dy) + 1)
    : (mode === "area" ? "Raio · " : "") + fmt(r / S);
}

export function animate(canvas, weather) {
  const ctx = canvas.getContext("2d"),
    w = canvas.width,
    h = canvas.height;
  const particles = Array.from({ length: 160 }, () => [
    Math.random() * w,
    Math.random(),
    Math.random() + 0.5,
  ]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let last = 0,
    prior;
  function frame(ms) {
    if (!canvas.isConnected) return;
    const mode = weather();
    if (!mode && mode === prior) return;
    if (ms - last >= (document.body.classList.contains("leve") ? 120 : 33) || mode !== prior) {
      last = ms;
      prior = mode;
      ctx.clearRect(0, 0, w, h);
      if (!mode) return;
      const t = ms / 1000;
      for (const [x, seed, s] of particles.slice(0, mode === "smoke" ? 22 : 160)) {
        const speed = { rain: 1.1, snow: 0.1, fire: 0.36, smoke: 0.07 }[mode];
        if (!speed) break;
        const u = (seed + t * s * speed) % 1;
        const left = x + Math.sin(t * s + x) * 18;
        ctx.beginPath();
        if (mode === "rain") {
          ctx.strokeStyle = "#b4dcff85";
          ctx.moveTo(x, u * h);
          ctx.lineTo(x - 5, u * h + 18 * s);
          ctx.stroke();
        } else if (mode === "smoke") {
          const y = h * (1 - u),
            g = ctx.createRadialGradient(left, y, 0, left, y, 136 * s);
          g.addColorStop(0, "#cbc6c227");
          g.addColorStop(1, "#cbc6c200");
          ctx.fillStyle = g;
          ctx.fillRect(left - 210, y - 210, 420, 420);
        } else {
          const fire = mode === "fire";
          ctx.fillStyle = fire
            ? "rgba(255," + Math.floor(205 - u * 130) + ",45," + (1 - u) + ")"
            : "#ffffffa8";
          ctx.arc(left, fire ? h - u * u * h * 0.65 : u * h, fire ? (1 - u) * s * 7 : s * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    if (!reduce.matches) raf = requestAnimationFrame(frame);
  }
  let raf;
  return () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  };
}
