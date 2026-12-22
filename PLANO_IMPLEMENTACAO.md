# Estudo & Diário: plano de implementação

## Arquivos
| Arquivo | Função |
|---|---|
| `index.html` | App inteiro (HTML, CSS, JS) |
| `manifest.webmanifest` | Instalação como PWA |
| `sw.js` | Offline: rede primeiro, cache como reserva |
| `icone-192.png`, `icone-512.png`, `apple-touch-icon.png` | Ícones |

## Como publicar
1. Envie todos os arquivos, na mesma pasta, para uma hospedagem estática com https (GitHub Pages, Netlify, Cloudflare Pages etc.).
2. No Android (Chrome): menu > Instalar app. No iPhone (Safari): Compartilhar > Adicionar à Tela de Início.
3. Ao mudar arquivos de forma importante, troque a versão em `sw.js` (`estudo-diario-v3` para `v4`).

Abrir o `index.html` direto do aparelho funciona para agenda, foco, tópicos e diário. Instalação, offline, conexão com o Spotify e, em geral, o YouTube precisam de https.

## Decisões
- **Visual coquette vintage:** papel creme, rosa antigo, fonte EB Garamond (no lugar da Nunito), desenhos próprios no menu, janelinha no diário, vitrola e polaroides.
- **Uma função `render()`** refaz só a aba atual. O player fica fora dessa área, por isso continua tocando ao trocar de aba.
- **Eventos por delegação:** `data-a` (cliques), `data-k` (digitação, sem redesenhar), `data-c` (caixas, seletores, arquivos).
- **Campo extra `desde` no tópico** (não estava no pedido): um tópico novo não conta contra os dias anteriores a ele, para não zerar a sequência. Se nenhum tópico existia no dia, todos contam.
- **Excluir um tópico** apaga também as contagens dele.
- **Tokens do Spotify** ficam em chave separada (`estudo-diario-spotify`), fora do modelo, para nunca irem num backup futuro.
- **Resultados da API do Spotify** não são salvos; só o que você escolhe guardar (nome e endereço).
- **Sessão com voz:** o item fica visível pelo tempo escolhido ou até a voz terminar, o que for maior. A pausa entre itens é de no mínimo 700 ms.
- **Música iniciada pela sessão** substitui o que estava no player, para não tocar duas ao mesmo tempo.
- **Pulso visual** vem desligado se o aparelho pede menos movimento.

## Modelo de dados (`localStorage`, chave `estudo-diario-v1`)
```js
{
  topicos:[{id, emoji, titulo, metodo:"ciclos"|"resumo"|"mapa", meta, notaFoto?, desde}],
  logs:{"AAAA-MM-DD":{c:{idTopico:contagem}, f:"fechamento do dia"}},
  midias:[{id, titulo, tipo:"link"|"file"|"spotify", url?, spotifyUri?, kind}],
  diario:[{id, t, text, spotifyLink?}],
  sub:{sel, extras, pulso, voz, dur, vis, vol, musica, volMusica, fundo},
  loop:true,
  dd:{text, link, ed},
  spotifyConfig:{clientId, redirectUri}
}
```
Arquivos de áudio e vídeo: IndexedDB `estudo-diario-media`, store `f`, chave = id.

Regras: ciclos conta como feito com contagem >= meta; resumo e mapa com >= 1. Progresso = feitos ÷ total. Sequência = dias seguidos com 100% (se hoje não fechou, conta a partir de ontem).

## Abas
- **Agenda:** mês ou semana, progresso por dia, painel com contadores e fechamento.
- **Foco:** anel de progresso dos tópicos de ciclos.
- **Mídias:** links, arquivos, player, repetir e conexão opcional com Spotify.
- **Sessão:** revisão ao vivo com texto, voz e música.
- **Diário:** páginas com data, rascunho e música vinculada.
- **Tópicos:** cadastro, fotos e mural.

## Spotify (conferido em dezembro de 2026)
- PKCE, sem Client Secret. Redirect URI em https, ou `http://127.0.0.1:porta` para testes; `localhost` não é aceito.
- Plano **Personal**: uso não comercial, o dono precisa de Premium, até 5 usuários adicionados em User Management.
- A autorização vence após um tempo (em geral 6 meses) e o app pede novo login.
- Busca limitada a 10 resultados de cada tipo.
- **Atenção à Política de Desenvolvedor:** ela proíbe sobrepor o áudio do Spotify a outro áudio e sincronizá-lo com conteúdo visual. A Sessão com música do Spotify (junto com voz e texto) provavelmente se enquadra nisso. Para desligar essa opção, mude `SPOTIFY_NA_SESSAO` para `false` no `index.html`.
- Antes de compartilhar o app: a política pede atribuição com o logotipo oficial (hoje há só texto e link) e uma política de privacidade.
- Referências: [política](https://developer.spotify.com/personal/documentation/policy), [redirect URIs](https://developer.spotify.com/personal/documentation/web-api/concepts/redirect_uri), [guia do plano Personal](https://developer.spotify.com/personal/documentation/web-api/tutorials/building-with-ai).

## Limitações conhecidas
- iPhone pode ignorar o volume de música e voz definido pelo app.
- Voz depende das vozes em pt-BR instaladas no aparelho.
- Vibração não funciona no iPhone.
- Áudio pode parar com a tela bloqueada, conforme o navegador.
- Limpar os dados do navegador apaga tudo (ainda não há backup).

## Ideias futuras (não implementadas)
- Backup e restauração em `.json`
- Lembretes diários
- Pomodoro e revisão espaçada como modelos
- Playlists de estudo no Spotify
- Timer para desligar sozinho
