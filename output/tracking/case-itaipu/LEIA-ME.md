# Rastreamento da página Case Itaipu

Página: https://impulseiadigital.com.br/case-itaipu/

Reutiliza GTM-PXMJX87L, GA4 G-FG4JSKTY1N e Pixel Meta 1198220019292323. GTM versão 5 publicada em 11/12/2026: 2 tags, 2 acionadores e 8 variáveis adicionados; nenhuma tag existente alterada ou excluída. Os acionadores novos exigem domínio correto, caminho /case-itaipu/, case_id=itaipu e tracking_scope=case.

## Contato e conversão

`whatsapp_click`: intenção de abrir conversa com a Impulse IA. Identificador `cta_id=case_contact`, seção `case-itaipu`. Dispara GA4 e Meta Contact, com cópia CAPI e mesmo event_id. Não comprova mensagem enviada, atendimento, contrato ou venda. A CAPI envia o endereço canônico do case e remove a query string.

Meta: usar a conversão personalizada **Case Itaipu | Contato WhatsApp (botão)**, ID **1006377958752534**: evento Contact com `cta_id` exatamente igual a `case_contact`. Essa regra separa o case mesmo quando a interface da Meta apresenta somente a raiz do domínio. A conversão anterior **Case Itaipu | Clique no WhatsApp**, ID **1452574250190547**, filtra a URL e permanece como referência auxiliar; não somar as duas como contatos diferentes. Conversões personalizadas filtram eventos existentes, sem gerar um segundo envio.

## Eventos do case

| Código | Significado |
|---|---|
| view_case_itaipu | Página do case visualizada |
| click_site_lavanderia | Clique para abrir o site da lavanderia, inclusive no celular da animação |
| click_instagram_lavanderia | Clique para abrir o Instagram da lavanderia |
| click_perfil_google | Clique para abrir o perfil da lavanderia no Google |
| click_planos_impulseia | Clique para abrir os planos no site institucional |
| view_relatorios | Acesso ao relatório visível na tela |
| open_relatorios | Visitante abre a demonstração do relatório |
| case_video_start | Vídeo do relatório inicia de fato |
| case_video_progress | Vídeo alcança 25%, 50%, 75% ou 90% |
| case_video_complete | Vídeo chega a pelo menos 98%, considerando a reprodução em loop |
| view_sistema_impulseia | Bloco da plataforma fica visível |
| scroll_25 / scroll_50 / scroll_75 / scroll_90 | Marcos de rolagem do case |

Todos os eventos acima vão para GA4; navegação, abertura do relatório e visualização do case/plataforma também vão ao Pixel como eventos personalizados com o mesmo código. Somente PageView e Contact têm cópia CAPI. Visitas, vídeos, rolagem e cliques externos não são marcados como venda ou como contato.

## Como separar do site principal no GA4

Administrador → Exibição de dados → Comparações:

- **Case Itaipu | Somente esta página**: caminho da página = /case-itaipu/.
- **Site principal | Somente página inicial**: caminho da página = /.

Essas comparações filtram o local da interação, inclusive quando a mesma pessoa visita as duas páginas. Os totais sem filtro da propriedade continuam incluindo ambas. No contato, usar também a dimensão **Botão de contato** = case_contact.

Dimensões adicionadas: Origem da experiência (tracking_scope), Case identificado (case_id), Ação do case em português (event_label), Vídeo do case (video_title) e Percentual assistido do vídeo (video_percent). Dimensões existentes de seção, botão e interesse preservadas. As definições novas não preenchem retroativamente dados anteriores.

UTMs recebidas no case são preservadas ao abrir os planos da Impulse IA. Nenhum telefone, texto da mensagem ou dado de cliente é enviado nos eventos GA4. Tokens CAPI permanecem somente no Worker.

## Validação

TypeScript e build de produção aprovados. scripts/test-case-tracking.mjs executa os scripts reais do contêiner publicado, GA4 e Pixel com toda a coleta externa interceptada, em desktop e mobile. Confere ações, marcos do vídeo, UTM, IDs Pixel/CAPI, isolamento da página principal e URL canônica da CAPI. A coleta interceptada não comprova recebimento nos painéis; essa verificação é registrada separadamente após publicação.

Verificação nos painéis em 11–12/12/2026:

- GA4: chegada de `view_case_itaipu` e `scroll_25` observada no tempo real.
- Meta Pixel: recebimento de visualização do case, abertura do relatório, visualização da plataforma, navegação para planos e Contact observado nos eventos de teste.
- CAPI: teste técnico de PageView enviado ao endpoint publicado retornou HTTP 200 e foi observado no Meta como **Processado / Servidor**, ID `13495dba-d1af-4b18-83eb-374d1f8a4a24`. Isso confirma o percurso endpoint → Meta. O pareamento Pixel/Contact/CAPI foi validado nos testes controlados; o teste técnico acima não comprova uma conversa real nem o pareamento de um contato real no painel.
- Nenhuma mensagem de WhatsApp foi enviada durante os testes.

## Destino da campanha Meta

Campanha **Impulse IA | Leads Site | Lavanderias RJ**, ID `52508823129702`, conta **Impulse IA** (`1909573550415647`).

Em 12/12/2026 foram publicados com destino `https://impulseiadigital.com.br/case-itaipu/`:

- **D | Recorte do ecossistema**, ID `52510185213502`.
- **E | Case completo Itaipu**, ID `52510186115902`.

A Meta confirmou ambos em **Em processamento** após a publicação e deixou a lista sem rascunhos pendentes. Os parâmetros de campanha existentes foram preservados. A publicação do anúncio E incluiu o rascunho anterior de criativo, com autorização expressa do usuário. Os anúncios A, B e C permaneceram desativados; orçamento, público e otimização não foram alterados nesta operação.
