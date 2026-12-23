import { $, area, notice, sheets, sheetOptions, escape as e, load, uid, systems } from "./base.js?v=17";
let service;
export function legacy() {
  area.innerHTML = `<article class="arte"><h2>Suas fichas na nuvem</h2>
 <p>Crie uma conta ou entre pelo Puter. Escolha quais fichas guardar e recupere uma cópia em outro navegador.</p>
 <button id="conectar" class="btn">Conectar ao Puter</button></article>
 <article><h3>Você controla o envio</h3><p>Ao conectar, o navegador carrega o SDK do <a href="https://puter.com/privacy" target="_blank" rel="noopener">Puter</a>. Use um aparelho de confiança. Cada envio cria uma versão com todos os campos e o retrato, usando o espaço da sua conta. Não há sincronização automática. As cópias locais continuam aqui após sair.</p></article>`;
  const button = $("#conectar");
  async function login() {
    try {
      button.disabled = true;
      if (!window.puter) {
        await load("https://js.puter.com/v2/");
        if (!puter.auth.isSignedIn()) {
          button.textContent = "Entrar ou criar conta";
          return;
        }
      }
      if (!puter.auth.isSignedIn()) await puter.auth.signIn({ attempt_temp_user_creation: false });
      const user = await puter.auth.getUser();
      if (!user?.username) throw Error();
      service = puter.fs;
      if (button.isConnected) connected(user.username);
    } catch {
      notice("Não foi possível conectar. Permita a janela de login e tente novamente.");
    } finally {
      button.disabled = false;
    }
  }
  button.onclick = login;
  if (window.puter?.auth.isSignedIn()) login();
}
function connected(name) {
  area.innerHTML = `<article><div class="linha"><h2>${e(name)}</h2><button class="mini" id="logout">Sair da conta</button></div>
 <p>O envio inclui o retrato e anotações privadas. Selecione somente a sua ficha.</p>
 <div class="botoes"><select aria-label="Ficha local" id="backup">${sheetOptions()}</select><button class="btn" id="send">Salvar nova versão</button></div></article>
 <article><div class="linha"><h3>Minhas versões</h3><button class="mini" id="refresh">Atualizar</button></div><div id="backups"></div></article>`;
  $("#logout").onclick = async () => {
    await puter.auth.signOut();
    service = null;
    account();
  };
  const list = $("#backups");
  async function refresh() {
    list.textContent = "Consultando sua conta…";
    try {
      const files = await service.readdir("./");
      list.replaceChildren();
      for (const f of files
        .filter((x) => /^hubpg-\d+-[a-z0-9-]+\.json$/i.test(x.name))
        .sort((a, b) => b.name.localeCompare(a.name))) {
        const row = document.createElement("div");
        row.className = "linha item";
        row.innerHTML =
          "<span>" +
          e(new Date(+f.name.split("-")[1]).toLocaleString("pt-BR")) +
          " · " +
          e(decodeURIComponent(f.name.split("-").slice(2, -5).join(" "))) +
          '</span><button class="mini">Recuperar cópia</button><button class="mini">Excluir</button>';
        row.querySelector("button").onclick = async () => {
          try {
            const obj = JSON.parse(await (await service.read(f.name)).text());
            if (
              obj.modeloLocal &&
              !Object.hasOwn(systems, obj.sistema) &&
              obj.modeloLocal.id === obj.sistema
            ) {
              definirModelo(obj.modeloLocal);
              const models = JSON.parse(localStorage.getItem("hubpg-modelos") || "[]");
              localStorage.setItem("hubpg-modelos", JSON.stringify([...models, obj.modeloLocal]));
            }
            if (!Object.hasOwn(systems, obj.sistema) || !obj.ident || typeof obj.ident !== "object")
              throw Error();
            obj.id = "f" + uid();
            await HubPGRetratos.unpack(obj);
            obj.atualizado = new Date().toISOString();
            localStorage.setItem("hubpg-fichas", JSON.stringify([...sheets(), obj]));
            location.href =
              "personagem.html?" +
              new URLSearchParams({ sistema: obj.sistema, ficha: obj.id, campanha: obj.campanha || "" });
          } catch {
            notice("Não consegui recuperar a ficha. Verifique o arquivo e o espaço local.");
          }
        };
        row.lastChild.onclick = async () => {
          if (confirm("Apagar esta versão da nuvem?")) {
            try {
              await service.delete(f.name);
              refresh();
            } catch {
              notice("Falha ao excluir a versão.");
            }
          }
        };
        list.append(row);
      }
      if (!list.children.length) list.textContent = "Nenhuma ficha salva nesta conta.";
    } catch {
      list.textContent = "Não foi possível consultar os arquivos da conta.";
    }
  }
  $("#refresh").onclick = refresh;
  refresh();
  const send = $("#send");
  send.onclick = async () => {
    const f = sheets().find((f) => f.id === $("#backup").value);
    if (!f) return notice("Selecione uma ficha.");
    send.disabled = true;
    try {
      const slug = (f.ident.nome || "personagem")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/gi, "-")
        .slice(0, 60);
      await service.write(
        "hubpg-" + Date.now() + "-" + slug + "-" + uid() + ".json",
        JSON.stringify({ ...(await HubPGRetratos.pack(f)), modeloLocal: systems[f.sistema]?.modeloLocal }),
        { overwrite: false },
      );
      notice("Versão salva na nuvem.");
      refresh();
    } catch {
      notice("Falha no envio. A cópia local continua salva.");
    } finally {
      send.disabled = false;
    }
  };
}
