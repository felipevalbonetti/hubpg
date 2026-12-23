import { online, reference } from "./acervo-sonoro.js?v=mesa12";
let browserAudio;
import { $, area, notice, get, put, download } from "./base.js?v=17";
import { gm, transmit, radio, spectator, roomOpen } from "./sala.js?v=17";
// A ordem dos dez primeiros sons também define os atalhos e o protocolo da sala.
const bank = [
  ["Chuva", "chuva", "Clima", true],
  ["Trovão", "trovao", "Clima"],
  ["Disparo", "disparo", "Combate"],
  ["Passos", "passos", "Movimento"],
  ["Coração", "coracao", "Tensão", true],
  ["Interferência", null, "Tensão"],
  ["Combate", "combate", "Trilhas", true],
  ["Suspense", "suspense", "Trilhas", true],
  ["Floresta", "floresta", "Ambiente", true],
  ["Fogueira", "fogueira", "Ambiente", true],
  ["Tempestade", "tempestade", "Clima", true],
  ["Raio próximo", "relampago", "Clima"],
  ["Chuva forte", "temporal", "Clima", true],
  ["Estrondo", "estrondo", "Clima"],
  ["Ajustar cinto", "beltHandle2", "Movimento"],
  ["Fechar livro", "bookClose", "Objetos"],
  ["Virar página", "bookFlip2", "Objetos"],
  ["Abrir livro", "bookOpen", "Objetos"],
  ["Machadada", "chop", "Combate"],
  ["Tecido", "clothBelt", "Movimento"],
  ["Rangido", "creak1", "Tensão"],
  ["Piso de madeira", "creak3", "Tensão"],
  ["Abrir porta", "doorOpen_1", "Objetos"],
  ["Fechar porta", "doorClose_2", "Objetos"],
  ["Sacar lâmina", "drawKnife1", "Combate"],
  ["Bolsa no chão", "dropLeather", "Objetos"],
  ["Moedas", "handleCoins2", "Objetos"],
  ["Corte", "knifeSlice2", "Combate"],
  ["Clique metálico", "metalClick", "Objetos"],
  ["Trinco", "metalLatch", "Objetos"],
  ["Panela de metal", "metalPot1", "Objetos"],
  ["Garoa e trovão distante", "garoa", "Clima", true],
  ["Chuva leve", "chuva-leve", "Clima", true],
  ["Sino", "bell_01", "Ambiente"],
  ["Gongo", "gong_01", "Ambiente"],
  ["Louça", "dishes_01", "Ambiente"],
  ["Máquina", "machine_01", "Ambiente"],
  ["Água espirrando", "splash_01", "Ambiente"],
  ["Mola", "spring_01", "Ambiente"],
  ["Interruptor", "switch_001", "Ambiente"],
  ["Folhas de papel", "paper_01", "Ambiente"],
  ["Explosão", "explosion", "Combate"],
  ["Golpe", "hit_01", "Combate"],
  ["Estampido", "shot_01", "Combate"],
  ["Martelo", "hammer_01", "Combate"],
  ["Golpe no metal", "metal_hit_01", "Combate"],
  ["Golpe na madeira", "wood_hit_01", "Combate"],
  ["Vidro", "glass_001", "Combate"],
  ["Ruído estranho", "weird_01", "Tensão"],
  ["Batida metálica", "metal_slam_01", "Tensão"],
  ["Madeira rangendo", "wood_squeak_01", "Tensão"],
  ["Madeira quebrando", "wood_breaking_01", "Tensão"],
  ["Estalo de madeira", "wood_cracking_01", "Tensão"],
  ["Madeira caindo", "wood_falling_01", "Tensão"],
  ["Metal caindo", "metal_falling_01", "Tensão"],
  ["Pancada", "slam_01", "Tensão"],
  ["Chaveiro", "keys_01", "Objetos"],
  ["Abrir cadeado", "lock_open_01", "Objetos"],
  ["Chapa de metal", "metal_sheet_01", "Objetos"],
  ["Mola de aço", "metal_spring_01", "Objetos"],
  ["Abrir portão", "metal_open_01", "Objetos"],
  ["Fechar portão", "metal_close_01", "Objetos"],
  ["Carpintaria", "wood_hammer_01", "Objetos"],
  ["Falha digital", "glitch_001", "Tecnologia"],
  ["Acesso negado", "error_001", "Tecnologia"],
  ["Acesso liberado", "confirmation_001", "Tecnologia"],
  ["Notificação", "question_001", "Tecnologia"],
  ["Pulso eletrônico", "tick_001", "Tecnologia"],
  ["Terminal", "computerNoise_000", "Tecnologia"],
  ["Comporta abrindo", "doorOpen_000", "Tecnologia"],
  ["Comporta fechando", "doorClose_000", "Tecnologia"],
  ["Campo de força", "forceField_000", "Ficção científica"],
  ["Impacto na nave", "impactMetal_000", "Ficção científica"],
  ["Canhão laser", "laserLarge_000", "Ficção científica"],
  ["Pistola laser", "laserSmall_000", "Ficção científica"],
  ["Raio retrô", "laserRetro_000", "Ficção científica"],
  ["Propulsor", "thrusterFire_000", "Ficção científica"],
  ["Motor da nave", "spaceEngineLarge_000", "Ficção científica"],
  ["Gosma", "slime_000", "Ficção científica"],
  ["Turbina", "engineCircular_000", "Ficção científica"],
  ["Implosão", "explosionCrunch_000", "Ficção científica"],
  ["Magnum", "magnum", "Combate"],
  ["Tiro de pólvora negra", "polvora", "Combate"],
  ["Disparo duplo", "duplo", "Combate"],
  ["Rajada", "rajada", "Combate"],
  ["Tiro distante", "tiro-longe", "Combate"],
  ["Tiroteio", "tiroteio", "Combate"],
];
const pads = bank.map((v) => v[0]),
  tracks = bank.map((v) => v[1]);
const repeat = new Set(bank.flatMap((v, i) => (v[3] ? [i] : [])));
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
const buffers = new Map();
function crossfade(ctx, src) {
  const n = Math.min(Math.floor(src.sampleRate * 0.6), Math.floor(src.length / 6));
  const out = ctx.createBuffer(src.numberOfChannels, src.length - n, src.sampleRate);
  for (let ch = 0; ch < src.numberOfChannels; ch++) {
    const a = src.getChannelData(ch),
      b = out.getChannelData(ch);
    b.set(a.subarray(0, b.length));
    for (let j = 0; j < n; j++) {
      const angle = (Math.PI * 0.5 * j) / n;
      b[j] = b[j] * Math.sin(angle) + a[b.length + j] * Math.cos(angle);
    }
  }
  return out;
}
async function sample(ctx, i) {
  if (i === 5) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 1.25, ctx.sampleRate);
    const a = b.getChannelData(0);
    let prev = 0;
    for (let j = 0; j < a.length; j++) {
      const t = j / ctx.sampleRate;
      prev = 0.52 * prev + 0.48 * (2 * Math.random() - 1);
      a[j] =
        Math.min(1, t * 55, (1.25 - t) * 6) *
        (0.35 * prev * (0.65 + 0.35 * Math.sin(31 * t * t)) +
          0.027 * Math.sin(6.28 * (1440 * t - 410 * t * t)));
    }
    return b;
  }
  const response = await fetch("assets/sons/" + tracks[i] + ".mp3?v=mesa12");
  if (!response.ok) throw Error();
  const b = await ctx.decodeAudioData(await response.arrayBuffer());
  return [0, 8, 9, 10, 12, 31, 32].includes(i) ? crossfade(ctx, b) : b;
}
async function sound(i, on) {
  if (!audio || !Number.isInteger(i) || !pads[i]) return;
  const ctx = audio,
    b = $("#pad" + i);
  const old = loops.get(i);
  if (old) {
    loops.delete(i);
    if (old.src) {
      old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.018);
      old.src.stop(ctx.currentTime + 0.1);
    }
  }
  b?.setAttribute("aria-pressed", String(!!on));
  b?.removeAttribute("aria-busy");
  if (!on) return;
  const track = {};
  loops.set(i, track);
  b?.setAttribute("aria-busy", "true");
  try {
    if (!buffers.has(i)) {
      // Limita o uso de memória das faixas longas sem interromper a reprodução.
      if (buffers.size >= 8) buffers.delete(buffers.keys().next().value);
      buffers.set(
        i,
        sample(ctx, i).catch((err) => {
          buffers.delete(i);
          throw err;
        }),
      );
    }
    const buffer = await buffers.get(i);
    if (loops.get(i) !== track) return;
    b?.removeAttribute("aria-busy");
    const src = (track.src = ctx.createBufferSource()),
      gain = (track.gain = ctx.createGain());
    src.buffer = buffer;
    src.loop = repeat.has(i);
    src.connect(gain);
    gain.connect(mix);
    const volume = +$("#level" + i).value / 100;
    if (src.loop) {
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.34);
    } else gain.gain.value = volume;
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
      if (loops.get(i) === track) {
        loops.delete(i);
        b?.setAttribute("aria-pressed", "false");
      }
    };
    src.start();
  } catch {
    if (loops.get(i) !== track) return;
    buffers.delete(i);
    loops.delete(i);
    b?.removeAttribute("aria-busy");
    b?.setAttribute("aria-pressed", "false");
    notice("Não foi possível carregar " + pads[i] + ". Tente novamente.");
  }
}
function stop() {
  buffers.clear();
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
  // Cada voz combina uma banda de frequências, modulação e reflexões próprias.
  function mod(param, hz, amount) {
    const lfo = audio.createOscillator(),
      amp = audio.createGain();
    lfo.frequency.value = hz;
    amp.gain.value = amount;
    lfo.connect(amp);
    amp.connect(param);
    lfo.start();
    voiceNodes.push(lfo, amp);
  }
  function echo(time, feedback, rate = 0) {
    const d = audio.createDelay(),
      g = audio.createGain();
    d.delayTime.value = time;
    g.gain.value = feedback;
    if (rate) mod(d.delayTime, rate, 0.003);
    tail.connect(d);
    d.connect(g);
    g.connect(d);
    g.connect(destination);
    g.connect(monitor);
    voiceNodes.push(d, g);
  }
  if (mode === "Cavaleiro") {
    filter("highpass", 180);
    filter("lowpass", 3200);
    echo(0.006, 0.48);
    echo(0.017, 0.31);
  }
  if (mode === "Oráculo") {
    filter("highpass", 270);
    echo(0.044, 0.38, 1.7);
    echo(0.225, 0.46, 0.65);
  }
  if (mode === "Submerso") {
    filter("lowpass", 670);
    mod(tail.frequency, 1.4, 280);
    echo(0.09, 0.4, 2.5);
  }
  if (mode === "IA de bordo") {
    filter("highpass", 260);
    filter("lowpass", 4900);
    const g = link(audio.createGain());
    g.gain.value = 0.72;
    mod(g.gain, 112, 0.48);
    echo(0.024, 0.34);
  }
  if (mode === "Entidade abissal") {
    filter("lowpass", 880);
    const g = link(audio.createGain());
    g.gain.value = 0.68;
    mod(g.gain, 19, 0.44);
    echo(0.38, 0.54, 0.48);
  }
  if (mode === "Megafone") {
    filter("bandpass", 1450);
    tail.Q.value = 1.15;
    const saturator = link(audio.createWaveShaper());
    saturator.curve = Float32Array.from({ length: 1024 }, (_, j) => 0.48 * Math.tanh((j / 512 - 1) * 10));
    echo(0.152, 0.23);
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
const localPlayers = new Map();
function stopLocal(clear = false) {
  browserAudio?.stop();
  if (clear) {
    browserAudio?.cancel();
    browserAudio = null;
  }
  for (const [node, dispose] of localPlayers) {
    node.pause();
    if (clear) dispose();
    else if (node.readyState) node.currentTime = 0;
  }
}
async function localSounds(enable) {
  const input = $("#localAudio"),
    panel = $("#mySounds");
  const tracks = (await get("sons-locais")) || [];
  if (!panel.isConnected) return;
  // Serializa alterações para dois downloads simultâneos não sobrescreverem a lista.
  let pending = Promise.resolve();
  function update(fn) {
    const result = pending.then(fn);
    pending = result.catch(() => {});
    return result;
  }
  function add(track) {
    return update(async () => {
      if (track.ref && tracks.some((t) => t.ref?.id === track.ref.id)) return;
      await put("sons-locais", [...tracks, track]);
      tracks.push(track);
      if (panel.isConnected) row(track);
    });
  }
  function row(track) {
    const line = document.createElement("div");
    line.className = "linha item";
    const name = document.createElement("strong"),
      player = document.createElement("audio");
    name.textContent = track.file.name;
    if (track.ref) name.append(document.createElement("br"), reference(track.ref));
    player.controls = true;
    player.preload = "none";
    player.src = URL.createObjectURL(track.file);
    let source;
    player.onplay = () => {
      enable();
      if (!source) {
        source = audio.createMediaElementSource(player);
        source.connect(mix);
      }
    };
    player.onerror = () => notice("Formato indisponível neste navegador. Tente MP3 ou WAV.");
    const repeat = document.createElement("label"),
      box = document.createElement("input");
    box.type = "checkbox";
    repeat.className = "botoes";
    repeat.append(box, "Repetir");
    box.onchange = () => (player.loop = box.checked);
    const del = document.createElement("button");
    del.className = "mini";
    del.textContent = "Excluir";
    const dispose = () => {
      player.pause();
      source?.disconnect();
      URL.revokeObjectURL(player.src);
      localPlayers.delete(player);
      line.remove();
    };
    localPlayers.set(player, dispose);
    del.onclick = async () => {
      if (!confirm("Excluir o áudio deste navegador?")) return;
      del.disabled = true;
      try {
        await update(async () => {
          await cofre.keep("sons-locais/"+crypto.randomUUID(),{item:track,title:track.file.name},"Lixeira")
          await put(
            "sons-locais",
            tracks.filter((t) => t !== track),
          );
          tracks.splice(tracks.indexOf(track), 1);
          dispose();
        });
      } catch {
        del.disabled = false;
        notice("Não foi possível excluir este áudio.");
      }
    };
    line.append(name, player, repeat, del);
    panel.append(line);
  }
  tracks.forEach(row);
  browserAudio = online($("#commonSounds"), add);
  input.disabled = false;
  input.onchange = async () => {
    input.disabled = true;
    try {
      for (const file of input.files) {
        if (!file.type.startsWith("audio/") || !file.size || file.size > 40 * 1024 * 1024) {
          notice("Use arquivos de áudio de até 40 MB cada.");
          continue;
        }
        await add({ file });
      }
    } catch {
      notice("Não foi possível salvar o áudio. Confira o espaço neste navegador.");
    } finally {
      input.value = "";
      input.disabled = false;
    }
  };
}

export function stopAudio() {
  stopLocal(true);
  off();
  if (gm() && $("#shareSound")?.checked) transmit("sound", { stop: true });
  stop();
  accept = false;
  window.removeEventListener("keydown", keys);
}
function keys(ev) {
  if (ev.repeat || ev.ctrlKey || ev.altKey || ev.metaKey || ev.target.matches("input,textarea,select"))
    return;
  $("#pad" + (ev.key === "0" ? 9 : +ev.key - 1))?.click();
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
  area.innerHTML = `<article><h2>Ambientes e efeitos</h2><p>Use as teclas de 1 a 9 e 0. Ajuste o volume de cada som abaixo do botão. Toque novamente em uma trilha para interromper.</p>
 <div class="linha"><label>Volume geral<input id="volume" type="range" value="60"></label><button id="stop" class="mini">Parar sons</button></div>
 <div class="botoes"><input id="findSound" type="search" placeholder="Buscar entre ${pads.length} sons" aria-label="Buscar som"><select id="groupSound" aria-label="Categoria de som"><option value="">Todas as categorias</option>${Array.from(new Set(bank.map((v) => v[2])), (g) => "<option>" + g + "</option>").join("")}<option value="playing">Em reprodução</option></select></div>
 <details id="commonSounds"><summary>Buscar mais sons online</summary>
 <p>Pesquise no Wikimedia Commons. As prévias tocam só no seu aparelho. Salve as favoritas em Meus sons para usar na mesa.</p>
 <form class="botoes"><input type="search" name="term" maxlength="90" required aria-label="Som no Wikimedia Commons" placeholder="Ex. chuva, trovão ou floresta"><button class="mini">Buscar</button></form>
 <p role="status"></p><div class="sounds-list"></div><button class="mini" data-more hidden>Carregar mais</button></details>
 <details><summary>Meus sons · importar áudio</summary><p>Importe arquivos autorizados de até 40 MB cada. Eles ficam neste navegador e entram nas gravações de voz enquanto tocam. Os efeitos da galeria abaixo podem ser compartilhados ao vivo.</p>
 <input id="localAudio" type="file" aria-label="Importar sons" accept="audio/*" multiple disabled><div id="mySounds"></div></details>
 <div class="pads">${pads.map((n, i) => `<div><button aria-pressed="false" id="pad${i}"><small>${i < 10 ? ((i + 1) % 10) + " · " : ""}${repeat.has(i) ? "Contínuo" : bank[i][2]}</small>${n}</button><input type="range" id="level${i}" value="80" aria-label="Volume de ${n}"></div>`).join("")}</div>
 <p id="noSounds" hidden>Nenhum som com esse filtro.</p>
 <label class="botoes"><input id="shareSound" type="checkbox">${gm() ? "Compartilhar efeitos e receber rádio" : "Receber rádio e efeitos do mestre"}</label>
 <p>Mantenha esta seção aberta para ouvir os efeitos da sala. <a href="assets/sons/creditos.txt" target="_blank" rel="noopener">Créditos e licenças do áudio</a></p></article>
 <article><h2>Modulador de voz</h2><p>Use fones de ouvido para evitar retorno. O microfone fica neste aparelho. Só os clipes que você escolher enviar são compartilhados. Para o rádio, use clipes de até 600 KB. Ao trocar de seção o microfone desliga.</p>
 <div class="botoes"><select id="preset" aria-label="Filtro de voz">${["Rádio", "Robô", "Espectral", "Demônio", "Telefone", "Caverna", "Cavaleiro", "Oráculo", "Submerso", "IA de bordo", "Entidade abissal", "Megafone", "Natural"].map((n) => "<option>" + n + "</option>").join("")}</select><button id="micro" class="btn">Ativar microfone</button><button id="record" class="mini" disabled>Gravar áudio</button></div>
 <label class="botoes"><input type="checkbox" id="listen"> Ouvir minha voz nos fones</label><div id="clips"></div></article>`;
  const norm = (v) =>
    v
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const favorites = new Set(JSON.parse(localStorage.getItem("hubpg-audio-fav") || "[]"));
  const bins = new Map(),
    container = $(".pads");
  container.className = "soundGroups";
  const onlyFav = document.createElement("button");
  onlyFav.className = "mini";
  onlyFav.textContent = "☆ Favoritos";
  onlyFav.setAttribute("aria-pressed", "false");
  onlyFav.onclick = () => {
    const on = onlyFav.getAttribute("aria-pressed") !== "true";
    onlyFav.setAttribute("aria-pressed", on);
    onlyFav.textContent = on ? "★ Favoritos" : "☆ Favoritos";
    filterSounds();
  };
  $("#groupSound").after(onlyFav);
  bank.forEach(([title, , category], i) => {
    if (!bins.has(category)) {
      const box = document.createElement("details");
      box.open = true;
      box.innerHTML = "<summary>" + category + '</summary><div class="pads"></div>';
      bins.set(category, box);
      container.append(box);
    }
    const pad = $("#pad" + i).parentElement;
    const star = document.createElement("button");
    star.className = "starSound";
    star.setAttribute("aria-label", "Favoritar " + title);
    function state() {
      star.textContent = favorites.has(i) ? "★" : "☆";
      star.setAttribute("aria-pressed", favorites.has(i));
    }
    star.onclick = () => {
      if (favorites.has(i)) favorites.delete(i);
      else favorites.add(i);
      localStorage.setItem("hubpg-audio-fav", JSON.stringify([...favorites]));
      state();
      filterSounds();
    };
    state();
    pad.append(star);
    bins.get(category).lastChild.append(pad);
  });
  function filterSounds() {
    const cat = $("#groupSound").value,
      q = norm($("#findSound").value);
    let count = 0;
    bank.forEach(([n, , g], i) => {
      const show =
        (onlyFav.getAttribute("aria-pressed") !== "true" || favorites.has(i)) &&
        (!cat || (cat === "playing" ? loops.has(i) : cat === g)) &&
        norm(
          n +
            " " +
            g +
            (["disparo", "magnum", "polvora", "duplo", "rajada", "tiro-longe", "tiroteio"].includes(tracks[i])
              ? " tiros disparos"
              : ""),
        ).includes(q);
      $("#pad" + i).parentElement.hidden = !show;
      if (show) count++;
    });
    for (const box of bins.values()) {
      box.hidden = !box.querySelector(".pads > div:not([hidden])");
      if (q || cat || onlyFav.getAttribute("aria-pressed") === "true") box.open = true;
    }
    $("#noSounds").hidden = !!count;
  }
  $("#findSound").oninput = $("#groupSound").onchange = filterSounds;
  const group = $("#groupSound");
  const observer = new MutationObserver(() => {
    if (group.isConnected && group.value === "playing") filterSounds();
  });
  observer.observe(container, { subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
  function enable() {
    init();
    mix.gain.value = +$("#volume").value / 100;
  }
  localSounds(enable);
  $("#volume").oninput = enable;
  pads.forEach(
    (_, i) =>
      ($("#level" + i).oninput = (ev) => {
        const node = loops.get(i)?.gain;
        if (node) {
          node.gain.cancelScheduledValues(audio.currentTime);
          node.gain.setTargetAtTime(+ev.target.value / 100, audio.currentTime, 0.018);
        }
      }),
  );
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
    stopLocal();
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
