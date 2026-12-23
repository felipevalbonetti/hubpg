(() => {
  const body = document.body,
    profile = document.createElement("a");
  profile.className = "perfil-link";
  profile.href = "mesa.html#perfil";
  profile.title = "Perfil de jogador";
  profile.setAttribute("aria-label", "Perfil de jogador");
  const top = document.querySelector(".barra-topo");
  if (!top) return;
  top.append(profile);
  function avatar() {
    const name = localStorage.getItem("hubpg-apelido") || "";
    const src = localStorage.getItem("hubpg-avatar");
    profile.textContent = name ? name[0].toUpperCase() : "";
    if (!name)
      profile.innerHTML =
        '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0116 0v2"/></svg>';
    if (src?.startsWith("data:image/")) {
      const img = new Image();
      img.src = src;
      img.alt = "";
      profile.replaceChildren(img);
    }
  }
  avatar();
  addEventListener("hub-avatar", avatar);
  const capa = document.querySelector(".capa");
  if (!capa) return;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)"),
    dust = document.createElement("div");
  dust.className = "faiscas";
  dust.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 54; i++) {
    const dot = document.createElement("i");
    dot.style.cssText =
      "left:" +
      Math.random() * 100 +
      "%;top:" +
      Math.random() * 115 +
      "%;--d:" +
      (6 + Math.random() * 13) +
      "s;animation-delay:-" +
      Math.random() * 16 +
      "s;--s:" +
      (1 + Math.random() * 2.3) +
      "px";
    dust.append(dot);
  }
  capa.append(dust);
  function move(x, y) {
    capa.style.setProperty("--mx", x * 12 + "px");
    capa.style.setProperty("--my", y * 9 + "px");
    capa.style.setProperty("--halo", 62 + x * 27 + "%");
  }
  capa.addEventListener("pointermove", (e) => {
    if (!reduced.matches && e.pointerType !== "touch") {
      const b = capa.getBoundingClientRect();
      move(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * 2 - 1);
    }
  });
  capa.onpointerleave = () => move(0, 0);
})();

(() => {
  let audio;
  function sound(clip) {
    if (localStorage.getItem("hubpg-mudo") === "1") return;
    audio?.pause();
    audio = new Audio("assets/sons/" + clip + ".mp3");
    audio.volume = 0.19;
    audio.play().catch(() => {});
  }
  window.hubInterface = sound;
  document.addEventListener(
    "click",
    (ev) => {
      const a = ev.target.closest("a");
      if (a?.closest("#trilhas")) sound("switch_001");
      else if (a?.getAttribute("href")?.startsWith("#")) sound("bookFlip2");
      else if (a?.closest(".portal") && !a.target) sessionStorage.setItem("hubpg-folha", "1");
    },
    true,
  );
  if (sessionStorage.getItem("hubpg-folha")) {
    sessionStorage.removeItem("hubpg-folha");
    sound("bookFlip2");
  }
})();
