# Case Itaipu — visualizador de portfólio

Prévia local: http://127.0.0.1:5185/case-itaipu/

## Escopo atual aprovado para desenvolvimento

A primeira versão extensa foi substituída por um visualizador compacto para prospecção manual pelo WhatsApp. Não é uma segunda apresentação institucional.

- Identificação da Impulse IA como autora e da #1 Lavanderia Express Itaipu como cliente/case no Rio de Janeiro.
- Título: Ecossistema digital para lavanderia self-service. Chamada: Que tal conectar tudo isso à sua lavanderia? Explore o case de Itaipu. A chamada leva aos atalhos na própria página.
- O próprio componente `EcosystemSection`, em modo `compact`, com ferramentas, feixes, celular e fachada. Não é uma captura recortada. Fundo transparente sobre o roxo da página, sem as legendas Site da unidade e Visita à lavanderia. Ciclo automático contínuo enquanto a animação está visível, com controle discreto de pausa e respeito a movimento reduzido. O comportamento padrão do site principal é preservado.
- Três atalhos com miniaturas reais: website, Instagram e Perfil da Empresa no Google.
- Website correto: https://1lavanderiaitaipu.com.br/niteroi/
- Relatório em vídeo, aberto na própria página. O vídeo só é montado ao abrir e respeita movimento reduzido.
- Bloco curto sobre a plataforma integrada em desenvolvimento: campanhas e resultados, base de clientes (CRM), histórico de consumo e reativação pelo WhatsApp em uma plataforma exclusiva da Impulse IA. A comunicação apresenta funcionalidades integradas, sem tom de dica. Mensagens limitadas a clientes cadastrados e autorizados; sem promessa de atualização em tempo real absoluto.
- Sem menu, preços, pop-up, formulário ou CTA para o site institucional, que será enviado depois na prospecção.

## Arquivos

- Página e estilos: `src/case/CaseItaipu.tsx`, `src/case/case-itaipu.css`.
- Configuração e materiais: `src/case/caseContent.ts`.
- Animação compartilhada: `src/EcosystemSection.tsx`, adaptada por `src/case/CaseConnectedPreview.tsx`.
- Vídeo: `src/case/CaseMedia.tsx`.
- Rastreamento: `src/case/caseTracking.ts`.
- Capturas atuais: `output/design/case-itaipu/atalhos/`. As capturas na pasta superior correspondem ao estudo inicial, descartado.
- Open Graph: `public/case-itaipu/og-case-itaipu.png`, 1200 × 630. Fonte editável gerada por `scripts/build-case-og.mjs`.

## Rastreamento preparado

Usa o container GTM existente uma única vez. Não adiciona outro Google tag, Pixel ou CAPI. Eventos apenas no dataLayer até a importação e validação da nova tag de eventos GA4.

Ativos: `view_case_itaipu`, `click_site_lavanderia`, `click_instagram_lavanderia`, `click_perfil_google`, `view_relatorios`, `view_sistema_impulseia`, `scroll_25`, `scroll_50`, `scroll_75`, `scroll_90`.

Visualizações não duplicam por reexecução de efeitos. As regiões de profundidade também cobrem saltos rápidos ao final. Em uma tela que já exiba o conteúdo inteiro, os marcos de profundidade podem ser visíveis sem rolagem; não equivalem a leitura.

`view_relatorios` significa que o acesso ao relatório ficou visível, não que o vídeo foi assistido até o final. Clique no site pelo celular animado também gera `click_site_lavanderia`, identificado pela seção `animacao`.

Importação aditiva pendente: `output/tracking/case-itaipu/GTM-PXMJX87L-case-itaipu-aditivo.json`. Usar Combinar e revisar os conflitos; não substituir o container publicado por esse arquivo parcial. Nenhuma conta foi alterada.

## Build e validação

1. `node node_modules/typescript/bin/tsc -b`
2. `node node_modules/vite/bin/vite.js build`
3. `node scripts/prerender.mjs`
4. `node .review/test-case-hub.mjs`
5. `node .review/test-case-native-animation.mjs`
6. Com CHROME_PATH configurado, `node scripts/smoke.mjs dist` para regressão do site principal.

O build gera HTML independente para `/case-itaipu/`, com metadados, canonical e Open Graph próprios. O componente animado e seus estilos compactos são limitados a essa página.

Skills aplicadas: frontend-design, design-principles, img-to-html para leitura das referências, animate, animation-performance, mobile-native, cro, copywriting, web-design-guidelines, react-bits para consulta de referências e pro-designer na composição Open Graph. Referências consultadas: Magic UI Animated Beam, Aceternity UI, React Bits, Aura, Tigran e galerias OG/footer. Nenhuma nova dependência instalada; reaproveitados logos, fontes e materiais reais do projeto.

Pendente: aprovação visual, teste em iPhone/Android físicos e dentro do WhatsApp, ativação e confirmação dos novos eventos no GA4. A prévia pública do compartilhamento só poderá ser confirmada após publicação autorizada. Não houve commit, push ou deploy.



## Contato e assinatura visual

O título mantém o conteúdo aprovado e usa a mesma família efetiva do site principal (Clash Display 600), caixa alta, texto claro e degradê roxo adaptados ao contraste do fundo original, sem painel claro. Botão “Solicitar orçamento” direciona ao WhatsApp institucional configurado em siteConfig, com mensagem pronta referente ao case. Usa o evento existente whatsapp_click (section_id: case-itaipu; cta_id: other_whatsapp) e a integração existente Contact/CAPI com o mesmo event_id. Não confirma mensagem enviada nem venda. O recebimento em produção depende da publicação e da validação no GTM/Meta; não houve disparo externo nos testes locais.


### Ajuste final: planos no site institucional

O CTA de orçamento foi substituído por “Conheça nossos planos”, com apoio “Veja planos e pacotes no site da Impulse IA”, para https://impulseiadigital.com.br/#planos. Preserva UTMs e o efeito luminoso original. Esse clique gera click_planos_impulseia, não whatsapp_click nem Contact. A tag GA4 aditiva preparada inclui o novo evento e continua pendente de importação/publicação. O título mantém o conteúdo aprovado em duas linhas explícitas, adaptadas à largura do card. Esta atualização substitui a descrição anterior do botão de contato.

### Correção: manter os dois caminhos

O botão principal “Solicitar orçamento” via WhatsApp foi restaurado, incluindo sua animação e o evento whatsapp_click. Abaixo, uma chamada secundária “Prefere conhecer as opções primeiro?” leva a “Conheça nossos planos e pacotes” no site institucional (#planos), com evento click_planos_impulseia e UTMs preservadas. Ambos permanecem visíveis; o acesso ao site não substitui o WhatsApp. Esta correção prevalece sobre a anotação anterior de substituição do botão.

### Refinamento visual da plataforma e das ações

Somente os dois blocos inferiores foram refinados. A plataforma usa película translúcida roxa com backdrop-filter estático (fallback com fundo em degradê), reflexos de vidro, ícones coloridos para campanhas/CRM/WhatsApp e uma animação curta ao entrar em tela. Os dois caminhos permanecem: WhatsApp principal com contorno luminoso e planos secundários com ícone de monitor azul. Texto, destinos e eventos preservados. Nenhuma dependência instalada. Referências consultadas: Magic UI Shine Border e Aceternity Background Gradient. Skills: frontend-design, img-to-html, animate, animation-performance, mobile-native e playwright. Validação local com requisições externas bloqueadas; produção não alterada.
