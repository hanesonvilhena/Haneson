# Rastreamento — Impulse IA Digital

Preparado em 5 de dezembro de 2026. Site: https://impulseiadigital.com.br/

## Arquitetura

- GTM: `GTM-PXMJX87L`. Mantém a tag Google existente.
- GA4: `G-FG4JSKTY1N`.
- Meta Pixel: `1198220019292323`, instalado exclusivamente pelo GTM.
- CAPI: endpoint no Cloudflare Worker existente, com token secreto no servidor.
- Google Ads receberá a ação importada do GA4. Não criar outra conversão principal direta para o mesmo clique.

## Eventos

| Evento | Quando acontece | Contexto |
| --- | --- | --- |
| `whatsapp_click` | Clique real em um dos 12 CTAs | Botão, seção, interesse e plano quando aplicável |
| `section_view` | Pelo menos metade do título visível durante 2 segundos | Seção |
| `plan_view` | Nome e preço visíveis durante 2 segundos | Plano |
| `plan_filter` | Mudança efetiva do filtro | Filtro anterior e atual |
| `portfolio_interaction` | Navegação ou interação manual no portfólio | Bloco e ação |
| `faq_open` | Abertura de uma pergunta | ID da pergunta |
| `conversion_bar_view` | Barra mobile exibida durante 400 ms | Barra mobile |
| `conversion_bar_dismiss` | Clique no X da barra | Barra mobile |
| `scroll_depth` | 25%, 50%, 75% e 90% alcançados | Percentual |

Visualizações e marcos de rolagem são registrados uma vez por sessão de aba, por meio de sessionStorage. Isso não equivale necessariamente à sessão de 30 minutos do GA4. Repetições de cliques são ações, não pessoas ou novos leads. Vídeos automáticos não geram interação. Aba em segundo plano não conta como exposição. Elementos cobertos pela navbar ou barra mobile são descontados da área visível.

O clique no WhatsApp é intenção de contato, sem confirmação de mensagem ou venda. Não existem eventos Purchase ou Lead automáticos, nem receita baseada no preço de um plano. Vendas serão confirmadas manualmente após pagamento, sem CRM nesta fase. O site não envia a mensagem ou o telefone dos links como parâmetros personalizados.

## Importar o container

1. No GTM, abrir o container `GTM-PXMJX87L` e exportar um backup atualizado.
2. Administração → Importar container → selecionar `GTM-PXMJX87L-rastreamento.json` desta pasta.
3. Usar **Mesclar**, com **substituição de itens conflitantes**. Revisar a comparação antes de confirmar. Não renomear duplicatas em uma segunda importação.
4. Conferir: 13 tags no total, 10 acionadores personalizados, 11 variáveis. A tag Google original deve continuar única e inalterada.
5. Testar no Preview antes de publicar. As novas tags só disparam no domínio de produção, com ou sem www.

O aplicativo precisa ser publicado com o novo código: o JSON sozinho não cria os eventos da dataLayer. A CAPI precisa também do Worker; não basta publicar somente os arquivos estáticos.

## GA4 e Google Ads

Marcar `whatsapp_click` como evento principal no GA4. Para medir sessões que expressaram interesse, configurar a contagem do evento principal uma vez por sessão; os eventos brutos continuam preservando cliques repetidos. Vincular a conta Google Ads e importar apenas essa ação como conversão principal, configurando a contagem de uma conversão por interação de anúncio. Não somar uma ação direta Google Ads para o mesmo clique.

Criar dimensões personalizadas de escopo evento para `cta_id`, `section_id`, `plan_id`, `interest_type`, `filter_id`, `previous_filter_id`, `faq_id`, `portfolio_action`, `portfolio_item`; criar métrica personalizada para `scroll_percent` se necessária nos relatórios. Não registrar `event_id` como dimensão: é um identificador único, de alta cardinalidade. Não somar o scroll nativo de 90% com o evento personalizado `scroll_depth`.

## CAPI no Cloudflare

O arquivo `wrangler.jsonc` preserva o nome `impulseia-digital`, entrega os assets por `ASSETS` e executa o Worker para `/api/tracking/*`. Verificar se o comando de deploy do Workers Builds usa essa configuração, sem um argumento `--assets` que ignore o Worker.

No painel do Worker, em variáveis e segredos:

1. Adicionar `META_TEST_EVENT_CODE` como segredo, com o código da aba Testar eventos da Meta.
2. Adicionar `META_CAPI_TOKEN` como **segredo**, gerado para o Pixel informado. Digitar diretamente no Cloudflare; não colar em chat, código, JSON do GTM ou GitHub.
3. Se houver `META_CAPI_ENABLED=false`, alterar para `true` durante a ativação. Sem token, a CAPI fica desativada. Para desligar rapidamente, usar `META_CAPI_ENABLED=false`.
4. Validar o endpoint `/api/tracking/config`: deve retornar somente o ID público e o estado habilitado, nunca o token.
5. Confirmar PageView e Contact na aba Testar eventos. Cada par navegador/servidor deve ter o mesmo nome e ID, permitindo deduplicação. O Contact significa clique de intenção no WhatsApp.
6. Depois da validação, remover o segredo de teste para enviar eventos de produção.

A correspondência usa IP e user-agent obtidos pelo servidor e os identificadores Meta disponíveis no navegador. Não coleta nome, e-mail ou telefone do visitante. Não prometer correspondência perfeita nem recuperação de eventos bloqueados antes de o código do site executar.

## Validação e limites

Testes automatizados: `scripts/test-tracking.mjs` e `scripts/test-tracking-browser.mjs`. Todos usam respostas simuladas: não comprovam recebimento real por GA4 ou Meta. O teste de navegador usa Chromium em desktop e perfis Android/iPhone emulados; não substitui teste físico em Safari.

Antes de considerar a instalação concluída: conferir Preview do GTM, GA4 DebugView, Meta Testar eventos, deduplicação navegador/servidor e importação da ação no Google Ads. A configuração das plataformas e publicação do container ainda precisam ser feitas. O modelo permanece sem sistema de consentimento nesta etapa, conforme escolha do usuário.

Para reproduzir o JSON: `node scripts/build-tracking-container.mjs "C:/Users/hanes/Downloads/GTM-PXMJX87L_workspace3.json"`.
