# Site principal — 11/12/2026

- Rodapé mais compacto, com logo, contato e links centralizados.
- Navbar menor, com o fosco original em toda a largura e altura ajustada. Corrigida a dependência de uma animação que podia deixar o cabeçalho transparente.
- Ver projeto real abre /case-itaipu/ e registra portfolio_interaction com open_case/case_itaipu.
- Paleta escura aprovada nas ferramentas, com acabamento de vidro nas caixas e no portfólio. Restaurados os ícones anteriores de benefícios e planos.
- A página independente do case foi preservada.

Validação: build TypeScript/Vite/prerender; smoke em cinco tamanhos, incluindo Android e iPhone emulados em Chromium; regressão de rastreamento em três perfis (11 contatos desktop, 12 em cada mobile); CAPI com chamadas simuladas; scripts publicados do GTM/GA4/Meta executados com toda a coleta interceptada, confirmando eventos GA4 e ID compartilhado Pixel/CAPI. Navegação Hero → case, visibilidade do cabeçalho e alinhamento/acessibilidade do rodapé verificados.

Nenhum contato de teste foi enviado às plataformas nesta revisão. Recebimento real nos painéis e testes em aparelhos físicos não foram repetidos. WhatsApp continua medindo intenção de contato, sem confirmar envio de mensagem ou venda.

O pacote local completo foi gerado em site-producao.tmp-6028 e validado. A troca da pasta local antiga está bloqueada pelo Windows (EPERM); a publicação usa o build limpo automático do Cloudflare.
