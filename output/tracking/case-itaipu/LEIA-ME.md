# Rastreamento da página Case Itaipu

Página: https://impulseiadigital.com.br/case-itaipu/

Reutiliza GTM-PXMJX87L, GA4 G-FG4JSKTY1N e Pixel Meta 1198220019292323. GTM versão 5 publicada em 11/12/2026: 2 tags, 2 acionadores e 8 variáveis adicionados; nenhuma tag existente alterada ou excluída. Os acionadores novos exigem domínio correto, caminho /case-itaipu/, case_id=itaipu e tracking_scope=case.

## Contato e conversão

`whatsapp_click`: intenção de abrir conversa com a Impulse IA. Identificador `cta_id=case_contact`, seção `case-itaipu`. Dispara GA4 e Meta Contact, com cópia CAPI e mesmo event_id. Não comprova mensagem enviada, atendimento, contrato ou venda. A CAPI envia o endereço canônico do case e remove a query string.

Meta: conversão personalizada **Case Itaipu | Clique no WhatsApp**, ID **1452574250190547**, filtra evento Contact e URL contendo /case-itaipu/. Não representa um segundo envio do evento.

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
