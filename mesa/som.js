import { $, area, notice, options, download } from "./base.js";
import { gm, transmit, radio, spectator, roomOpen } from "./sala.js";
const pads = ["Chuva", "Trovão", "Disparo", "Passos", "Coração", "Interferência", "Combate", "Suspense"];
let audio,
  mix,
  destination,
  stream,
  mic,
  monitor,
  rec,
  voiceNodes = [],
  accept = false;
const loops = new Map();
function init() {
  if (!audio) {
    audio = new AudioContext();
    mix = audio.createGain();
    mix.gain.value = 0.6;
    const compressor = audio.createDynamicsCompressor();
    mix.connect(compressor);
    compressor.connect(audio.destination);
    destination = audio.createMediaStreamDestination();
    compressor.connect(destination);
  }
  audio.resume();
}
function tone(freq, end, len, amp, delay = 0, shape = "sine") {
  const at = audio.currentTime + delay,
    g = audio.createGain();
  let osc;
  if (!freq) {
    const b = audio.createBuffer(1, Math.ceil(audio.sampleRate * len), audio.sampleRate);
    const samples = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < samples.length; i++) {
      last = (Math.random() * 2 - 1) * (1 - end) + end * last;
      samples[i] = last;
    }
    osc = audio.createBufferSource();
    osc.buffer = b;
  } else {
    osc = audio.createOscillator();
    osc.type = shape;
    osc.frequency.value = freq;
    osc.frequency.exponentialRampToValueAtTime(end, at + len);
  }
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(amp, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  osc.connect(g);
  g.connect(mix);
  osc.start(at);
  osc.stop(at + len);
}
function sound(i, on) {
  if (!audio || !Number.isInteger(i) || !pads[i]) return;
  clearInterval(loops.get(i));
  loops.delete(i);
  const repeat = (fn, ms) => {
    fn();
    loops.set(i, setInterval(fn, ms));
  };
  if (on) {
    let step = 0;
    if (i === 0) repeat(() => tone(0, 0.35, 2, 0.16), 440);
    if (i === 1) {
      tone(0, 0.97, 4, 2);
      tone(88, 23, 3, 0.55);
      tone(0, 0.9, 1, 0.6, 0.32);
    }
    if (i === 2) {
      tone(0, 0.22, 0.44, 0.9);
      tone(210, 28, 0.42, 0.85);
    }
    if (i === 3)
      for (let j = 0; j < 4; j++) {
        tone(110, 50, 0.2, 0.35, j * 0.46);
        tone(0, 0.8, 0.24, 0.44, j * 0.46);
      }
    if (i === 4)
      repeat(() => {
        tone(76, 45, 0.23, 0.8);
        tone(84, 48, 0.25, 0.51, 0.22);
      }, 960);
    if (i === 5) {
      tone(0, 0.05, 0.98, 0.33);
      tone(1720, 580, 0.13, 0.05, 0.04);
    }
    if (i === 6)
      repeat(() => {
        const n = [98, 98, 110, 98, 130, 123, 110, 82][step++ % 8];
        tone(n, n, 0.41, 0.15, 0, "triangle");
        tone(125, 38, 0.3, 0.48);
        tone(0, 0.4, 0.15, 0.11, 0.17);
      }, 335);
    if (i === 7)
      repeat(() => {
        tone(55, 54, 6, 0.24);
        tone(83, 82, 5, 0.14);
        tone(165, 168, 4, 0.09, 0.45);
      }, 2450);
  }
  const b = $("#pad" + i);
  if (b) b.setAttribute("aria-pressed", String(loops.has(i)));
}
function stop() {
  for (const i of loops.keys()) sound(i, false);
  if (mix) {
    mix.disconnect();
    mix = null;
    audio.close();
    audio = null;
  }
}
function voice() {
  for (const n of voiceNodes) {
    n.disconnect();
    if (n.stop)
      try {
        n.stop();
      } catch {}
  }
  voiceNodes = [];
  mic.disconnect();
  const mode = $("#preset").value;
  let tail = mic;
  function link(n) {
    voiceNodes.push(n);
    tail.connect(n);
    tail = n;
    return n;
  }
  function filter(type, hz) {
    const n = link(audio.createBiquadFilter());
    n.type = type;
    n.frequency.value = hz;
  }
  if (mode === "Rádio" || mode === "Telefone") {
    filter("highpass", mode === "Rádio" ? 500 : 350);
    filter("lowpass", mode === "Rádio" ? 3000 : 2400);
    const shape = link(audio.createWaveShaper());
    shape.curve = Float32Array.from(
      { length: 512 },
      (_, i) => Math.tanh((i / 256 - 1) * (mode === "Rádio" ? 6 : 2)) * 0.65,
    );
  }
  if (mode === "Robô" || mode === "Demônio") {
    const gain = link(audio.createGain()),
      osc = audio.createOscillator(),
      depth = audio.createGain();
    gain.gain.value = mode === "Robô" ? 0.15 : 0.65;
    osc.frequency.value = mode === "Robô" ? 65 : 32;
    depth.gain.value = 0.68;
    osc.connect(depth);
    depth.connect(gain.gain);
    osc.start();
    voiceNodes.push(osc, depth);
    if (mode === "Demônio") filter("lowpass", 1150);
  }
  if (mode === "Espectral") filter("highpass", 600);
  if (["Caverna", "Espectral", "Demônio"].includes(mode)) {
    const d = audio.createDelay(),
      g = audio.createGain();
    d.delayTime.value = mode === "Caverna" ? 0.31 : 0.13;
    g.gain.value = 0.52;
    tail.connect(d);
    d.connect(g);
    g.connect(d);
    g.connect(destination);
    g.connect(monitor);
    voiceNodes.push(d, g);
  }
  tail.connect(destination);
  tail.connect(monitor);
}
function off() {
  if (rec?.state === "recording") rec.stop();
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  for (const n of voiceNodes) {
    n.disconnect();
    if (n.stop)
      try {
        n.stop();
      } catch {}
  }
  mic?.disconnect();
  monitor?.disconnect();
  mic = monitor = null;
  voiceNodes = [];
  if ($("#micro")) {
    $("#micro").textContent = "Ativar microfone";
    $("#record").disabled = true;
    $("#listen").checked = false;
  }
}
export function stopAudio() {
  off();
  if (gm() && $("#shareSound")?.checked) transmit("sound", { stop: true });
  stop();
  accept = false;
  window.removeEventListener("keydown", keys);
}
function keys(ev) {
  if (ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey || ev.target.matches("input,textarea,select"))
    return;
  $("#pad" + (+ev.key - 1))?.click();
}
window.addEventListener("mesa-sound", ({ detail: v }) => {
  if (accept && v) {
    if (v.stop) {
      for (const i of loops.keys()) sound(i, false);
    } else sound(v.i, v.on);
  }
});
window.addEventListener("mesa-radio", ({ detail }) => {
  if (!accept || !$("#clips")) return;
  const a = document.createElement("audio"),
    caption = document.createElement("p");
  caption.textContent = "Rádio · " + (detail.name || "Mestre");
  a.src = detail.value;
  a.controls = true;
  $("#clips").append(caption, a);
  a.play().catch(() => notice("Áudio recebido. Aperte play para ouvir."));
});
export function audioPage() {
  area.innerHTML = `<article><h2>Ambientes e efeitos</h2><p>Atalhos de 1 a 8. Toque novamente em uma trilha para interromper.</p>
 <div class="pads">${pads.map((n, i) => '<button aria-pressed="false" id="pad' + i + '"><small>0' + (i + 1) + "</small>" + n + "</button>").join("")}</div>
 <div class="linha"><label>Volume<input id="volume" type="range" value="60"></label><button id="stop" class="mini">Parar sons</button></div>
 <label class="botoes"><input id="shareSound" type="checkbox">${gm() ? "Compartilhar efeitos e receber rádio" : "Receber rádio e efeitos do mestre"}</label>
 <p>Mantenha esta seção aberta para ouvir os efeitos da sala.</p></article>
 <article><h2>Modulador de voz</h2><p>Use fones de ouvido para evitar retorno. O microfone fica neste aparelho. Só os clipes que você escolher enviar são compartilhados. Para o rádio, use clipes de até 600 KB. Ao trocar de seção o microfone desliga.</p>
 <div class="botoes"><select id="preset" aria-label="Filtro de voz">${["Rádio", "Robô", "Espectral", "Demônio", "Telefone", "Caverna", "Natural"].map((n) => "<option>" + n + "</option>").join("")}</select><button id="micro" class="btn">Ativar microfone</button><button id="record" class="mini" disabled>Gravar áudio</button></div>
 <label class="botoes"><input type="checkbox" id="listen"> Ouvir minha voz nos fones</label><div id="clips"></div></article>`;
  function enable() {
    init();
    mix.gain.value = +$("#volume").value / 100;
  }
  $("#volume").oninput = enable;
  $("#shareSound").onchange = (ev) => {
    enable();
    accept = ev.target.checked;
  };
  for (let i = 0; i < pads.length; i++)
    $("#pad" + i).onclick = () => {
      enable();
      const on = !loops.has(i);
      sound(i, on);
      if (accept && gm()) transmit("sound", { i, on });
    };
  $("#stop").onclick = () => {
    for (const i of loops.keys()) sound(i, false);
    if (accept && gm()) transmit("sound", { stop: true });
  };
  window.addEventListener("keydown", keys);
  const btn = $("#micro"),
    record = $("#record");
  btn.onclick = async () => {
    if (stream) {
      off();
      return;
    }
    btn.disabled = true;
    try {
      enable();
      const input = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true } });
      if (!btn.isConnected) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = input;
      mic = audio.createMediaStreamSource(stream);
      monitor = audio.createGain();
      monitor.gain.value = $("#listen").checked ? 0.7 : 0;
      monitor.connect(audio.destination);
      voice();
      btn.textContent = "Desligar microfone";
      record.disabled = !window.MediaRecorder;
    } catch {
      off();
      notice("Microfone indisponível. Confira a permissão do navegador.");
    } finally {
      btn.disabled = false;
    }
  };
  $("#listen").onchange = (ev) => {
    if (monitor) monitor.gain.value = ev.target.checked ? 0.7 : 0;
  };
  $("#preset").onchange = () => {
    if (mic) voice();
  };
  record.onclick = () => {
    if (rec?.state === "recording") {
      rec.stop();
      return;
    }
    const chunks = [],
      r = (rec = new MediaRecorder(destination.stream));
    r.ondataavailable = (x) => chunks.push(x.data);
    r.onstop = () => {
      record.textContent = "Gravar áudio";
      const blob = new Blob(chunks, { type: r.mimeType }),
        url = URL.createObjectURL(blob),
        name = "voz." + (r.mimeType.includes("mp4") ? "m4a" : r.mimeType.includes("ogg") ? "ogg" : "webm");
      if (!record.isConnected) {
        download(url, name);
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        return;
      }
      const a = document.createElement("audio");
      a.controls = true;
      a.src = url;
      const l = document.createElement("a");
      l.href = url;
      l.className = "mini";
      l.download = name;
      l.textContent = "Baixar gravação";
      $("#clips").append(a, l);
      if (roomOpen() && !spectator() && blob.size <= 600000) {
        const send = document.createElement("button");
        send.textContent = "Enviar à sala";
        send.className = "mini";
        send.onclick = () => {
          const reader = new FileReader();
          reader.onload = () => radio(reader.result);
          reader.readAsDataURL(blob);
        };
        $("#clips").append(send);
      }
    };
    r.start();
    record.textContent = "Concluir gravação";
  };
}
