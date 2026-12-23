# HubPG

[HubPG](https://felipevalbonetti.github.io/hubpg/) reúne fichas de personagens, campanhas e um rolador de dados.

- **Início** permite buscar um sistema e criar uma ficha avulsa. Passe o mouse sobre um cartão, use Tab para focá-lo ou acione as setas da capa. A próxima ilustração entra pela direita e a anterior entra pela esquerda. A capa permanece selecionada até a próxima escolha. Os cartões e as fichas mantêm a identidade de cada RPG, e os menus usam o visual do HubPG.
- **Minhas fichas** mostra os personagens salvos neste navegador, inclusive os de campanhas. O link de uma ficha só abre os dados no navegador em que ela foi salva. **Excluir ficha** pede confirmação e apaga a cópia local. Resumos já publicados nas campanhas permanecem lá.
- **Campanhas** reúne o resumo, os personagens e o diário de cada mesa. Para vincular uma nova ficha à campanha, use **Criar personagem** dentro dela.
- **Rolar dados** permite escolher o dado de d4 a d100, a quantidade e o modificador. O d100 usa dezenas e unidades, com 00 e 0 valendo 100. O total considera todos os resultados, mesmo quando a bandeja mostra apenas os primeiros dados. O botão **Rolar** anima os dados até pararem no resultado. A opção **Animar rolagem** segue a preferência de movimento reduzido até você fazer uma escolha própria neste navegador.

O rodapé **Créditos das ilustrações** reúne as fontes disponíveis. A nova imagem de [Ordem Paranormal](https://i.pinimg.com/736x/0f/af/96/0faf9693b81f356567eb9951a342b23c.jpg) foi encontrada no Pinterest. A autoria e a licença ainda não foram confirmadas. A capa e os sete sistemas usam imagens encontradas no Yandex Imagens, com arquivos do Wikimedia Commons, da JoJo Wiki e da R. Talsorian Games. As reproduções foram redimensionadas e convertidas para WebP. A fotografia de *Circe Invidiosa* é de [Sailko](https://commons.wikimedia.org/wiki/File:John_william_waterhouse%2C_circe_invidiosa%2C_1892_%28adelaide%2C_art_gallery_of_south_australia%29_02_ciotola_che_versa_acqua.jpg), sob [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). A ilustração [Nails](https://rtalsoriangames.com/wp-content/uploads/2020/01/RTG-CPRed-Nails-SantiagoBetancur.jpg), de Santiago Betancur, aparece no cartão e na ficha Cyberpunk RED. A interação da galeria foi inspirada em [Hover members](https://skiper-ui.com/v1/skiper6) e implementada em JavaScript sem a dependência de React.

A Conduta usa Tinos em branco e reserva a textura de tinta para bordas e divisórias. JoJo usa Bangers nos títulos. Shadowdark usa UnifrakturCook e IM Fell English SC. As fontes e suas licenças ficam em `assets/`.

## Conta, salvamento e recuperação

1. Abra [Conta e nuvem](https://felipevalbonetti.github.io/hubpg/mesa.html#conta) e clique em **Conectar com ChatGPT**. Entre na conta e confirme na janela do [serviço do HubPG](https://biblioteca-hubpg.eternalflag256.chatgpt.site). Se o login interromper a conexão, clique de novo em **Conectar com ChatGPT** na mesa.
2. Use um perfil de navegador pessoal. A autorização abrange os dados do HubPG nesse navegador, inclusive suas notas privadas. Ao desconectar, as cópias locais permanecem no aparelho. Para trocar de usuário, use outro perfil do navegador.
3. Mantenha a aba da mesa e a janela de conexão abertas. A sincronização consulta a conta a cada 15 segundos e pode levar mais tempo em segundo plano. Antes de fechar, clique em **Sincronizar agora** e confira o horário da última sincronização. Em outro dispositivo, repita o login com a mesma conta.
4. Perfil, campanhas locais, fichas, sessões, setores do mapa, cenas, pistas, recursos dos sistemas e rascunhos de documentos usam o espaço privado. Cada registro pode ocupar até 16 MB, incluindo imagens codificadas. Cenas e pistas são agrupadas por campanha. A biblioteca local, os tokens, os áudios particulares e as preferências de interface ficam no navegador. A autenticação da mesa usa a mesma conta do acervo público e dos links de campanha. O painel Firebase opcional é independente.
5. Se houver edições concorrentes, escolha a versão a manter em **Conta e nuvem**. Uma cópia da outra vai para o histórico local. Reabra as fichas que já estavam em edição para ver mudanças recebidas de outro dispositivo.
6. **Histórico** na ficha abre as versões daquele personagem. **Histórico e lixeira** exibe as cópias locais, com até 20 por item e tipo. O histórico de edição agrupa mudanças em intervalos de 20 segundos. Ao excluir ou restaurar um item sincronizado, a alteração vai para os outros aparelhos. Em coleções, a recuperação restaura o conjunto inteiro. Limpar os dados do site apaga o histórico local. Guarde também uma exportação dos dados importantes.

### Salas persistentes

Em **Conta e nuvem**, crie uma sala e compartilhe o código permanente. Quem usar **Pedir entrada** aguarda aprovação em **Participantes e permissões**. O administrador pode aprovar, mudar papéis e revogar acessos. Mestres e administradores podem editar o mural. Participantes aprovados podem conversar e enviar arquivos. A sala guarda as últimas 150 mensagens e até 60 arquivos de 10 MB cada em PDF, TXT, PNG, JPG ou WebP. A exclusão de um arquivo coletivo pelo autor ou administrador é definitiva.

O mural, os arquivos, as permissões e a conversa continuam disponíveis com o mestre desconectado. Para jogar em tempo real, crie uma sessão em **Sala de jogo**. Na mesma aba, volte à sala persistente e use **Fixar convite da sessão ao vivo**. A conexão em tempo real tem convite e aprovação próprios. Encerra quando o anfitrião sai. A autorização da sala persistente não concede acesso aos dados privados do anfitrião.

### Durante a partida

- Em **Meu perfil**, defina banner, avatar, título, insígnia e biografia. Na barra da mesa, silencie os sons da interface ou ative **Modo leve**. **Modo foco** esconde a navegação até sair pelo botão ou pela tecla Esc. **Abrir janela** permite consultar uma ficha, a iniciativa ou um bloco de notas sobre o mapa. Arraste pelo cabeçalho e redimensione pelo canto.
- Em **Campanha**, acompanhe o dano descontado dos PV e as quedas a zero. Registre mortes no combate, marque críticos manualmente e inicie ou pause o cronômetro. Em **Diário privado e cartas**, use **Publicar na campanha** em registros compatíveis. Trechos entre colchetes duplos ficam censurados e o campo de segredo é omitido. A publicação seguinte atualiza o mesmo registro.
- Em **Mundo e tempo**, ajuste o calendário e a hora, avance os dias, consulte a fase aproximada da lua e marque locais no mapa-múndi. A reputação de facções e NPCs varia de −10 a +10.
- Em **Cenas e NPCs**, escolha duração, câmera, trilha, efeito e instante de reprodução. Salve as cenas, ajuste a ordem e inicie a sequência. Cada navegador reproduz os efeitos ao receber a cena. Latência e bloqueio de reprodução automática podem afetar a sincronia.
- Em **Investigar**, prepare pastas, mensagens, cofres, fechaduras, enigmas e documentos com ultravioleta, calor, rasura ou sobreposição. Use apenas senhas fictícias. O mestre libera as pistas e seu navegador valida combinações. O conteúdo desbloqueado vai apenas a quem acertou. **Permitir visões** autoriza efeitos de sanidade individuais, incluindo distorção visual e sussurros.
- Em **Mapa**, amplie a grade até 72 × 48 casas e crie setores por coordenadas e andares positivos ou negativos. Cada setor é independente. Use a roda do mouse ou os botões de zoom e **Mover câmera** para navegar. Vídeos MP4 e WebM de até 10 MB rodam em loop enquanto o mapa está aberto no mestre. O grupo recebe quadros comprimidos com a névoa aplicada, em frequência reduzida. A iluminação é visual. Use a névoa para ocultar informações.
- Arraste uma ficha ou toque no nome e depois na casa de destino. Edite a luz do token e sua direção. Em **Desenho, ataques e efeitos**, use ping, projéteis, magia, marcas persistentes, textos e formas. O som espacial usa a distância até o token controlado mais próximo. Ative-o no dispositivo que vai ouvir.
- Em **Criar documento**, troque a bancada entre couro, madeira, metal e gesso. A textura da bancada fica fora do arquivo exportado.

### Recursos de cada RPG

Em **Sala de jogo**, salve o sistema e abra **Sistema de RPG**. Os controles guardam seus valores por mesa, sistema e personagem, separados da ficha. Os resultados e catálogos ajudam na condução da partida. Consulte o livro adotado pela mesa para regras completas.

| Sistema | Ferramentas |
| --- | --- |
| Ordem Paranormal | Grimório, conjuração, afinidade, exposição e efeitos de sanidade opcionais |
| A Conduta | Dossiês de ocorrências e apresentação com trechos censurados |
| D&D 5e | Preparação e uso de magias, descansos, seleção do SRD 5.1, estimativa de encontros de 2014 e tesouros |
| Cyberpunk RED | Mercado de exemplo, implantes, humanidade e terminal fictício de símbolos |
| Shadowdark | Tocha de uma hora, registro de salas, encontros e acesso ao gerador de masmorras |
| JoJo | Gráfico animado do Stand, poderes da Aura, evolução e apresentação das habilidades |

## Compartilhar uma campanha

1. Em **Campanhas**, escolha a campanha em modo mestre. Em **Editar campanha** você pode incluir uma capa JPG, PNG ou WebP. Salve as alterações.
2. Clique em **Compartilhar** e entre com ChatGPT na janela do [serviço de campanhas](https://biblioteca-hubpg.eternalflag256.chatgpt.site/campanhas). Se o login fechar a comunicação entre as abas, clique em **Compartilhar** de novo no HubPG.
3. Confira a prévia. A cópia inclui capa, resumo, dados da campanha, personagens, frases, sessões e registros públicos da mesa. Missões secretas, diário privado, rolagens, mural, cenas e mapa ficam de fora. Evite incluir informações confidenciais nos campos públicos.
4. Clique em **Criar link de leitura** e depois em **Copiar link**. Qualquer pessoa que receber o endereço pode ler a cópia sem login. O serviço aceita até 50 campanhas por conta e 1,8 MB por cópia.
5. Para publicar mudanças no mesmo link, use a mesma conta, a mesma campanha e o mesmo navegador com os dados do site preservados. Selecione **Compartilhar** e **Atualizar link existente**. Em **Revogar link**, o autor exclui a cópia do serviço. Quem já abriu o link pode ter guardado o conteúdo.

O compartilhamento é manual e funciona sem Firebase. O link de leitura não dá acesso à edição nem substitui o convite para jogar ao vivo. Faça backup antes de limpar os dados do navegador.

### Ferramentas de sessão

- Na mesa, use **Mestre · trocar** ou **Jogador · trocar** antes de entrar. A troca local organiza as ferramentas. Na sala, o mestre aprova participantes e controla o que chega a cada um. A estrela fixa ferramentas e efeitos sonoros favoritos. **Meu perfil** guarda avatar, apelido, conquistas e histórico neste navegador.
- Em **Campanha**, organize a enciclopédia, os acontecimentos, os vínculos, as homenagens e as missões. Na sala, jogadores podem somar ou consumir itens do inventário. Só o mestre cria e edita registros. Os espectadores podem consultar os registros públicos.
- Em **Cenas e NPCs**, salve uma imagem, um texto e uma trilha. **Prévia** é local. **Apresentar** envia a cena para quem está conectado. Se o navegador bloquear o áudio automático, use o controle de reprodução.
- Na mesa, marque **Rolagem secreta** para enviar o pedido ao mestre. O navegador dele sorteia e registra o resultado. Para voltar às rolagens públicas, desmarque a opção.
- No mapa, atribua um token em **Controlado por** e escolha a visão individual ou do grupo em **Mapa e iluminação**. Na visão individual, quem não tem peça atribuída vê o mapa escuro. Ao reconectar, reatribua a peça em **Editar token**. O modo manual mantém a névoa pintada pelo mestre.
- Na visão automática, paredes e portas fechadas bloqueiam a linha de visão. Use a ferramenta de porta na mesma casa para abrir ou fechar. Destranque portas vermelhas antes de abrir. O mestre pode reposicionar as peças livremente. Use **Editar token** para mudar a vida e as condições. A régua e as áreas de magia são locais.

## Mesa de jogo

Abra [Mesa](https://felipevalbonetti.github.io/hubpg/mesa.html) ou **Abrir mesa da campanha**. Cada campanha guarda sua sessão por ID, separada da mesa avulsa. Trocar o sistema muda as ferramentas de preparação. Os arquivos da biblioteca e a galeria de tokens são compartilhados entre suas mesas neste navegador.

1. Em **Conta e nuvem**, use **Acessar cópias antigas no Puter** para conectar sua conta do [Puter](https://docs.puter.com/). Escolha uma ficha e use **Salvar nova versão**. Cada versão é um arquivo separado no espaço do usuário, incluindo retrato e anotações. A recuperação cria outra ficha local. O SDK externo só é solicitado ao conectar. Sair da conta ou excluir uma versão não apaga as cópias locais. As cópias são manuais e apenas de fichas. O admin das campanhas públicas continua separado.
2. Em **Sala de jogo**, salve o nome e o sistema, prepare o mapa e confira o histórico público antes de convidar o grupo. O mestre cria a sala, copia o convite e aprova cada entrada. Jogadores podem enviar uma cópia da ficha sem o retrato, mandar mensagens, rolar dados e mover peças atribuídas a eles. Espectadores acompanham em modo leitura. As mensagens diretas passam pelo mestre. Nomes de sala são apelidos e não comprovam identidade.
3. Em **Combate**, o mestre define os combatentes e ajusta os dados da iniciativa conforme a mesa. É possível informar o valor final para substituir a rolagem. Dano usa sinal negativo e cura usa positivo. O histórico guarda até 100 rolagens no navegador do mestre, que também controla o relógio de tensão e a tocha. Os resultados são calculados no navegador de quem rolou.
4. Em **Biblioteca**, qualquer pessoa pode ler documentos públicos sem entrar. Para adicionar um PDF ou TXT, escolha Público ou Privado antes de salvar. Filtre por título, anotação, favoritos ou sistema. O leitor de PDFs depende do navegador, que também pode oferecer pesquisa dentro do documento. Use o marcador para retomar uma página.
5. Em **Oficina de tokens**, escolha um retrato e arraste a imagem. O recorte de fundo por cor funciona melhor com fundos uniformes. Guarde uma peça no navegador, exporte PNG ou ajuste articulações, malha, brilho e balanço para exportar um ciclo em WebM onde houver suporte.
6. Em **Mapa**, use a grade inicial de 24 × 16, desenhe paredes, coloque objetos e arraste a ferramenta para pintar. A masmorra substitui o mapa atual após confirmação. Para esconder uma área, use a névoa. A escuridão é visual. A sala recebe uma versão achatada do mapa com a névoa aplicada e as peças visíveis. Coloque tokens estáticos, escolha o controlador e use **Mover peça** com um toque na origem e outro no destino.
7. Em **Som e voz**, busque entre 87 sons, combine ambientes e ajuste os volumes individuais. Busque por **tiros** para ver os sete efeitos de disparo. As teclas de 1 a 9 e 0 acionam os dez primeiros. Em **Buscar mais sons online**, procure gravações no Wikimedia Commons, ouça a prévia e salve uma cópia com o link de autoria e licença. Confira os termos de cada faixa antes de publicar uma gravação. Em **Meus sons**, importe arquivos de áudio autorizados de até 40 MB. Eles ficam no dispositivo e entram nas gravações se estiverem tocando. O compartilhamento ao vivo usa apenas os sons da galeria. Há 13 opções de voz, incluindo a natural. Consulte os [créditos das trilhas e efeitos](assets/sons/creditos.txt). Os participantes precisam abrir essa seção e aceitar o áudio. Grave com fones e envie clipes curtos pelo rádio. A saída é local, sem criação de um dispositivo virtual de áudio.
8. **Campanha → Diário privado e cartas** inclui o gerador de NPC, a linha do tempo e campos por sistema. Use [[texto]] para censurar trechos de descrições ao exportar uma carta ou revelá-la. O botão **Nova cena** repõe usos de habilidades e poderes de Aura. O **Mural de pistas** é privado. Em **Criar sistema**, os modelos locais usam somas, subtrações e multiplicações de valores numéricos. Não se executam expressões JavaScript do jogador.

As sessões ao vivo usam PeerJS 1.5.5 (licença MIT em `assets/vendor`) e o servidor público de sinalização da PeerJS. As conexões WebRTC podem expor o IP aos pares e dependem da rede e da disponibilidade do serviço. A transmissão ao vivo termina ao fechar a aba do mestre. Mapas, arquivos locais, rascunhos, diário, mural e galeria ficam no IndexedDB. Limpar o armazenamento do site apaga dados locais.

### Biblioteca e criação de documentos

- Em [Criar documento](https://felipevalbonetti.github.io/hubpg/mesa.html#documentos), comece com uma folha A4, carta real, dossiê ou terminal. Adicione textos, imagens, símbolos, carimbos e formas. Selecione uma camada na folha ou na lista para reposicionar e alterar propriedades. Rascunhos editáveis ficam neste navegador. PNG e PDF são cópias visuais de uma página.
- Na **Galeria de modelos**, escolha um dos sete universos e filtre por categoria. **Ficha livre** reúne os 48 modelos. D&D 5e e Shadowdark oferecem 11 modelos de fantasia, incluindo mapa, pergaminho e inscrição em pedra. Trocar de universo preserva os rascunhos existentes. O acabamento usa [texturas CC0 do Poly Haven](assets/materiais/creditos.txt). Selecione o nível antes de criar um cartão de acesso. Clique nos espaços de foto para carregar uma imagem e ajuste o recorte na camada. O menu **Acabamento** controla dobra, sangue e queimadura. O PDF respeita a proporção do objeto e a largura indicada no editor. Documentos de identificação são adereços fictícios de RPG, com aviso permanente na exportação.
- Em **Inserir → Objetos e fotos**, escolha uma das [fotografias incluídas](assets/objetos/creditos.txt) ou busque outras na API pública do Wikimedia Commons. A camada pode ser movida, girada, redimensionada, filtrada ou misturada ao papel. O recorte fica salvo no navegador. A busca online envia o termo ao Commons. Antes de publicar, confira as licenças e use **Baixar créditos**. O PDF inclui referências nos metadados.
- Em **Página**, use **Fundo fotográfico** nos modelos compatíveis. Desmarque para voltar à ilustração. As telas digitais e os documentos fictícios continuam editáveis.
- **Guardar na biblioteca** cria um PDF local privado. Em [Biblioteca](https://felipevalbonetti.github.io/hubpg/mesa.html#livros), use **Publicar** para enviar uma cópia ao [acervo da comunidade](https://biblioteca-hubpg.eternalflag256.chatgpt.site/). Entre com ChatGPT e confirme somente materiais que possa distribuir. Se a janela de login perder a seleção, escolha o arquivo de novo. Cada conta pode ter até 24 arquivos de até 20 MB cada.
- O serviço do acervo usa armazenamento separado no ChatGPT Sites. Apenas o autor pode tornar um envio privado, voltar a publicá-lo ou excluí-lo em **Gerenciar publicações**. O modo privado bloqueia novas leituras públicas. Cópias já baixadas permanecem com os leitores. Excluir uma cópia local não exclui a publicação. Favoritos e anotações são privados e locais.

As novas ilustrações têm créditos no rodapé. [C&E Dragon](https://commons.wikimedia.org/wiki/File:2010-01-C%26E_Dragon.png) é de David Revoy / Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). [Jotaro e Iggy](https://jojowiki.com/File:WSJ1991No28.png) é uma ilustração de Hirohiko Araki da Weekly Shonen Jump nº 28 de 1991, com direitos reservados. A JoJo Wiki não oferece licença de reutilização.

## Publicar no GitHub Pages

1. Crie um repositório chamado `hubpg`.
2. Suba todos os arquivos desta pasta, com o `index.html` na raiz.
3. Em Settings → Pages, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`, e clique em Save.
4. O site fica em `seuusuario.github.io/hubpg`.

O site é público. A instrução `noindex` pede aos buscadores que não o listem. Qualquer pessoa com acesso ao endereço ou ao repositório pode ler as campanhas publicadas.

## Editar campanhas sem Firebase

1. Abra **Campanhas**, escolha uma campanha e clique em **Editar campanha**. O mesmo botão aparece no topo da mesa vinculada. Para criar uma campanha, abra **Gerenciar campanhas**. Sem Firebase, o painel começa com as campanhas publicadas.
2. Escolha o status, edite o resumo e registre as frases marcantes de cada personagem, uma por linha. Clique em **Salvar campanha**. O painel grava a lista completa só neste navegador e neste endereço. A página inicial e as fichas passam a usar essa cópia.
3. Clique em **Ver campanhas** para conferir o resultado. Para publicar a lista inteira no repositório público, use **Baixar campanhas.js**, confira o conteúdo e substitua o arquivo de mesmo nome na raiz do repositório, na branch publicada pelo GitHub Pages.
4. Depois que o Pages atualizar, confira o site em uma janela anônima. **Voltar à versão publicada** apaga a cópia local das campanhas e volta a acompanhar as atualizações do site. As fichas individuais continuam no navegador.

Se limpar os dados do navegador, você perde a cópia local. Baixe o arquivo antes. Ao configurar o Firebase, o site passa a consultar a nuvem. Para levar as alterações locais para um banco vazio, publique o arquivo antes de ativar o Firebase e importe as campanhas no painel.

## Admin com conta e Google (Firebase)

O admin (`admin.html`, link "Gerenciar campanhas") tem **criar conta com nome de usuário e senha** e **entrar com o Google**.
Quem tem autorização pode adicionar, editar e remover campanhas (título, sistema, mestre, status, tema, resumo, personagens e diário de sessões).
As campanhas ficam no Firebase (Firestore), então o site atualiza na hora ao salvar, sem token do GitHub.

Configuração (uma vez só, depende da sua conta Google):

1. Em https://console.firebase.google.com crie um projeto (o Analytics pode ficar desligado).
2. **Authentication > Sign-in method**: ative **E-mail/senha** (é ela que guarda o nome de usuário) e **Google**.
3. **Authentication > Settings > Authorized domains**: adicione `felipevalbonetti.github.io`.
4. **Firestore Database > Criar banco** (modo produção, região `southamerica-east1`).
5. Cole o conteúdo de `firestore.rules` em **Firestore > Regras** e publique. Não precisa trocar nada.
6. **Configurações do projeto > Seus apps > Web (`</>`)**: registre um app e copie o `firebaseConfig` para o `firebase-config.js`. Faça commit.
7. Abra `admin.html`, crie a conta, copie o UID em Authentication e crie um documento com esse UID em `administradores` no console do Firestore. Use **Importar campanhas do site** na primeira vez.

Detalhes:
- Nome de usuário: 3 a 30 caracteres (letras sem acento, números, `.`, `-`, `_`). Senha: no mínimo 6 caracteres (o Firebase não aceita `1234`; `123456` funciona).
- Não há recuperação de senha nem confirmação de e-mail para contas de usuário. Se esquecer a senha, crie outra conta (ou apague a antiga no console do Firebase).
- Apenas UIDs autorizados pelo administrador do Firestore podem publicar campanhas.
- Sem o `firebase-config.js` preenchido, o painel funciona em modo local. Se a nuvem falhar, o site público mostra o `campanhas.js` com um aviso.

## Criar personagem

Cada campanha tem o botão **Criar personagem**, que abre a ficha do sistema de RPG daquela campanha. O sistema vem do campo `sistemaId` em `campanhas.js` (o painel admin preenche sozinho pelo nome do sistema que você digitar):

| `sistemaId` | Sistema | O que a ficha calcula sozinha |
|---|---|---|
| `ordem` | Ordem Paranormal | Criação no NEX 5%: distribuição de atributos, PV, SAN, PE, defesa, perícias treinadas e dados |
| `conduta` | A Conduta | Segue a ficha oficial em PDF (AGI, FOR, INT, FRE, VIG, resistências, ataques, árvore). **Sem cálculos**: PV, SAN, PE e defesa são digitados à mão, porque as regras ainda não foram informadas |
| `dnd5e` | D&D 5e | Livro do Jogador 2014, nível 1: compra de pontos ou rolagem, bônus de raça, PV, CA, salvaguardas e perícias |
| `cyberpunk` | Cyberpunk RED | Pontos de vida, humanidade, sorte, limiar de ferimento grave, teste de morte e bases das perícias. Aplique modificadores de implantes e armaduras manualmente. |
| `shadowdark` | Shadowdark | Rolagem de 3d6 por atributo, modificadores, CA sem armadura e espaços de equipamento. Informe os PV, a CA equipada e o progresso de nível. |
| `jojo` | JoJo’s Bizarre Adventure | Cinco atributos, 26 perícias e vida em colunas de Usuário e Aura. Poderes e notas de A a E ficam a critério da mesa. |
| `livre` | Ficha livre | Nada: você escreve atributos, recursos e perícias do jeito do seu sistema |

Os novos retratos de **JoJo** são salvos em alta resolução no IndexedDB do navegador, com até 2560 px no lado maior, e acompanham a exportação em JSON. Cada retrato do PDF tem 1200 × 1200 px. Para melhorar a nitidez de uma imagem salva na versão anterior, envie o arquivo original de novo.

Em **JoJo**, use **Colar ficha** e cole o texto desde o campo Nome. O importador reconhece valores como `Vida: 12/14 | 15/22` e `Intuição: +2 / +4`. Para facilitar a leitura dos poderes, comece cada um em uma linha com o nome seguido de dois-pontos. Confira o resumo e selecione **Criar nova ficha**. Confira os valores após importar. O texto é processado no navegador.

A ficha avisa quando algo foge das regras, mas não bloqueia. As fichas ficam salvas **no navegador de quem as criou**, então para guardar ou mandar para o mestre use **Exportar JSON** (e **Importar JSON** para abrir de novo) ou **Imprimir** (também serve para salvar em PDF). **Copiar resumo** gera o bloco para colar em `personagens` no `campanhas.js`.

Para criar um sistema novo, copie um bloco `SISTEMAS.xxx = {...}` em `sistemas.js` e ajuste. Quando as regras de A Conduta forem definidas, troque o `max: null` de PV, SAN e PE por uma conta, como em Ordem Paranormal.

## Baixar PDF

Abra uma ficha e escolha **Baixar PDF**. O navegador gera o arquivo com os valores atuais e o retrato. O site carrega localmente o pdf-lib 1.17.1 (licença MIT em `assets/vendor/`). Para testar, use um servidor HTTP como indicado abaixo.

- **A Conduta** usa um formulário A4 baseado no modelo fornecido, sem o retrato de exemplo nem os scripts do original. Campos muito longos e linhas extras vão para um anexo. As marcas são representadas por X. O download mantém os campos do formulário editáveis.
- **Ordem Paranormal** usa os dois arquivos de *Sobrevivendo ao Horror* fornecidos pelo responsável pelo projeto, com a versão editável de Kyuu. A ficha de agente usa NEX 5% e as regras de criação do livro básico. O retrato e os detalhes adicionais vão para um anexo. Para a outra ficha, abra **Ficha de série**, preencha a mesa e marque as regras opcionais. **Baixar PDF da série** exporta os dados da mesa separadamente. Eles são salvos com o personagem e as opções não alteram os cálculos do agente.
- **D&D 5e** usa a [ficha de 2014 em inglês do D&D Beyond](https://media.dndbeyond.com/compendium-images/marketing/dnd_5e_charactersheet_formfillable.pdf). O editor cria personagens de nível 1. O nome de cada magia vai para o círculo escolhido e a descrição vai para o anexo.
- **Cyberpunk RED** usa o modelo em português fornecido pelo responsável pelo projeto. Outras identidades vão para as notas e o campo Aliados tem espaço próprio. O seletor de localização distribui o cyberware pelos espaços da terceira página.
- **JoJo** usa as folhas de [Personagem](https://i.pinimg.com/originals/5c/e4/f1/5ce4f1fc165039748605ff104b96c741.jpg) e [Stand](https://i.pinimg.com/originals/95/27/4d/95274dd7e25c84042bcf26799fcdf8de.jpg) da comunidade como fundo. Há 93 campos editáveis, dois retratos e três gráficos. Os retratos e gráficos são impressos no estado da exportação. Os valores de Usuário e Aura seguem em campos editáveis adicionais quando preenchidos. O botão **PDF de pares** mantém a versão do HubPG com 128 campos.
- **Shadowdark** usa o modelo PT-BR fornecido, com 50 campos editáveis. Se a CA equipada estiver vazia, a exportação usa a CA sem armadura. Os 20 primeiros itens ficam na folha original. O excedente, o nome do jogador, o retrato e a história vão para um anexo quando preenchidos.
- **Ficha livre** usa um PDF do HubPG com paginação automática.

Os formulários mantêm a arte das páginas de origem e têm novos campos editáveis sem scripts incorporados. As marcações usam X. Os cálculos são feitos pelo site no momento da exportação. Respeite os avisos de uso pessoal das fichas das editoras.

Alterações feitas no PDF não voltam ao editor. Use **Exportar JSON** para reabrir a ficha em outro navegador.

## Ícone do site

O ícone da aba é `assets/icone.svg`. O logotipo do cabeçalho fica em `assets/d20.svg`. Para navegadores antigos, há o `favicon.png` (mais `favicon.ico` e `apple-touch-icon.png`). Para trocar, substitua esses três arquivos mantendo os nomes. Confira se você tem licença de uso da imagem atual.

## Editar à mão

Todo o conteúdo está em `campanhas.js`, em formato JSON. O painel também permite editar os personagens e as sessões de cada campanha. Copie um item existente para usar de modelo. O campo `id` não pode ter espaços nem acentos.

## Ver no computador

Na pasta do projeto, execute `python3 -m http.server 3000` e abra <http://localhost:3000/>. Use sempre o mesmo endereço para acessar os dados salvos. Ao abrir os arquivos com duplo clique, alguns navegadores separam o armazenamento de cada página. O modo local dispensa o Firebase e funciona sem as fontes externas.
