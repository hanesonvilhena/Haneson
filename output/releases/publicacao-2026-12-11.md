# Publicação — 11/12/2026

- Site principal: ícones coloridos com volume discreto na Hero, jornada, benefícios, planos, gestão mensal, marcos da operação e contatos. Identidade roxa, textos, preços, destinos e estrutura preservados.
- Nova página pública: https://impulseiadigital.com.br/case-itaipu/ com atalhos do case, animação do ecossistema, vídeo do relatório, apresentação da plataforma em desenvolvimento e dois caminhos: WhatsApp e planos no site institucional.
- Página do case preservada conforme aprovação; as melhorias de ícones do site principal são isoladas por escopo CSS.
- Nenhuma dependência adicionada. Configuração de segredos e Worker de rastreamento preservados.

Validação: TypeScript/Vite/prerender; pacote de produção; smoke em desktop, tablet, Android/iPhone emulados e 320px; case em quatro perfis com zero achados axe, links e eventos locais; comparação de textos/destinos do site; validações CAPI simuladas. O teste legado completo de GTM depende de um export original indisponível em Downloads; nenhum container GTM foi modificado nesta publicação. Os novos eventos específicos do case estão preparados no arquivo aditivo, pendentes de importação/validação no GTM.

A pasta anterior site-producao apresentou bloqueio de renomeação no Windows. O pacote novo foi gerado e testado na pasta temporária site-producao.tmp-27700. O Cloudflare faz build limpo a partir do código versionado.

Pendente: testes em aparelhos físicos. Conferência pública e hash do commit serão registrados após deploy.

Skills utilizadas: frontend-design, animate, animation-performance, mobile-native, img-to-html, web-design-guidelines e changelog-generator.
