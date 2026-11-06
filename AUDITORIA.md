# Auditoria de produção

Escopo: página única em português, código-fonte em src/ e entrega estática em site-producao/. Nenhuma alteração remota ou publicação foi realizada.

## Achados e correções

| Local | Achado | Correção |
| --- | --- | --- |
| index.html e src/main.tsx | A resposta inicial só tinha um contêiner vazio, e faltava favicon. | Pré-renderização de React, hidratação e favicon WebP. |
| src/App.tsx | A Hero desktop enviava um PNG de 2,09 MB. O logotipo de 450 kB estava no caminho inicial. | Desktop responsivo em WebP de 305–499 kB, variante mobile de 127 kB e logo de 25 kB. Os PNGs da Hero continuam disponíveis como fallback. |
| src/ProblemSection.tsx | Quatro capturas podiam competir com a Hero e exigiam até 2,44 MB em conjunto. | WebP de prioridade baixa e carregamento preguiçoso. As quatro variantes somam cerca de 629 kB. |
| src/hero-orbit.css | A órbita e a flutuação contínuas só podiam ser interrompidas saindo da área visível ou usando movimento reduzido. | Botão de pausa e retomada. Os efeitos de rolagem e as imagens aprovadas foram mantidos. |
| public/ e scripts/production.mjs | A saída do Vite copiava vídeos e imagens históricas mesmo sem referência ativa. | Pacote derivado do build com inventário. Nenhuma mídia original foi apagada. |
| package.json e pnpm-lock.yaml | Duas dependências de fonte estavam declaradas sem uso no código. | Removidas Barlow Condensed e Manrope. A fonte Inter local e todas as bibliotecas de interação foram mantidas. |
| README.md | A documentação descrevia a primeira etapa do site. | Instruções atuais de edição, build, verificação e hospedagem. |

A revisão de interface seguiu as diretrizes da Vercel e as skills frontend-design, web-design-guidelines, mobile-native, animate e animation-performance. A alteração no movimento de entrada desktop preserva o deslocamento e a escala, mas parte de 86% de opacidade para a imagem continuar perceptível durante a hidratação. As demais mudanças de movimento adicionam controle de pausa à Hero e preservam a lógica existente.

## SEO e leitura por sistemas de busca

- Título e descrição da página, HTML em pt-BR, H1 único, favicon e Open Graph.
- Conteúdo pré-renderizado do mesmo React usado no navegador, com planos, benefícios e perguntas frequentes no HTML entregue.
- JSON-LD Schema.org Service, Person, BusinessAudience e ServiceChannel, com os dados comerciais existentes. Os perfis externos do portfólio são da lavanderia demonstrada e não foram atribuídos ao prestador como perfis oficiais.
- robots.txt sem bloqueios globais. Sitemap, canonical, og:url e imagem social absoluta são gerados apenas quando SITE_URL é informado. llms.txt não foi incluído porque a página já expõe o conteúdo em HTML e não há uma função distinta para duplicá-lo.
- Uma rota pública com navegação por fragmentos. O teste simulou a hospedagem em subdiretório.

## Segurança

pnpm audit retornou zero avisos na consulta ao registro npm. O build e o teste foram executados com o lockfile atual. A busca por padrões comuns de chaves privadas e tokens no código ativo não encontrou correspondências. Não há formulário com envio de dados ou provedor de analytics instalado. Os CTAs abrem canais externos; o código emite apenas um evento local de conversão.

O arquivo _headers define proteção contra enquadramento, MIME sniffing e restrições de câmera, microfone e localização no Cloudflare Pages. HTTPS e cabeçalhos reais dependem da hospedagem. CSP restritiva exige validação no domínio, pois GSAP e Motion aplicam estilos em linha.

## Inventário

- 41 arquivos no pacote sem SITE_URL, total de 23,73 MB.
- 38 recursos originais preservados no projeto e omitidos do pacote, total de 111,49 MB. Incluem dois MP4 de gravações removidas da interface, versões antigas da Hero, capturas substituídas e arte de soluções desativadas.
- .review/production-inventory.json lista os caminhos individuais incluídos e omitidos. Os arquivos de referência, as cópias de revisão e os originais de trabalho ficam fora do Git por padrão.
- A seção de soluções antiga e seus estilos foram mantidos como código histórico. Nenhuma exclusão definitiva foi feita.

## Validação e pendências

- TypeScript e Vite aprovados.
- Chromium com desktop, tablet, perfis emulados de Android e iPhone e viewport de 320 px. Verificadas as âncoras, menu, abertura e navegação das três galerias, fechamento por Esc, preços e destinos WhatsApp, FAQ e ausência de overflow horizontal global. A suíte verifica erros de console e recursos ausentes durante esses percursos.
- axe-core executado nos cinco perfis, sem violações WCAG detectadas nos estados testados. Isso não equivale a certificação WCAG nem a teste com leitor de tela.
- Os links do projeto de exemplo, Instagram e Google responderam HTTP 200 seguindo redirecionamentos. A conversa de WhatsApp não foi enviada.
- Testes de campo, INP real, PageSpeed público, Safari iOS real e Chrome Android real dependem de publicação e dispositivos. Não existe URL pública definida.
- A pasta não está inicializada como Git. Consulte o README para conectar o repositório autorizado e configurar a hospedagem.

## Lighthouse 13.6.0 em HTTP local com gzip

| Perfil | Desempenho anterior → final | Acessibilidade | Boas práticas anterior → final | SEO | LCP anterior → final | CLS final | TBT final |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 50 → 54 | 100 | 96 → 100 | 100 | 8,05 s → 5,4 s | 0,017 | 660 ms |
| Desktop | 75 → 95 | 100 | 96 → 100 | 100 | 3,87 s → 1,1 s | 0,001 | 10 ms |

Uma rodada intermediária registrou 71 em desempenho mobile. A tabela usa a rodada mais recente do pacote entregue. A transferência observada caiu de 1.765 para 976 KiB no perfil mobile e de 5.448 para 1.546 KiB no desktop. Layout e execução de scripts continuam sendo os maiores custos da thread principal no mobile. O bundle JavaScript inicial permanece em aproximadamente 561 kB minificado e 185 kB gzip. Dividir a inicialização das seções interativas é uma etapa futura que precisa ser testada com a navegação por fragmentos e os efeitos de rolagem.

Os relatórios brutos estão em .review/lighthouse-baseline-gzip-mobile.json, .review/lighthouse-baseline-gzip-desktop.json, .review/lighthouse-entrega-mobile.json e .review/lighthouse-entrega-desktop.json. TBT é uma métrica de laboratório, não substitui INP. O PageSpeed Insights e os dados de campo permanecem pendentes de publicação.

A pausa e a retomada da Hero foram verificadas em 390 e 1440 px. Também foi verificado que, com JavaScript desativado, o HTML ainda contém o H1, os cinco planos e as nove perguntas frequentes. As capturas de referência e da entrega foram registradas com movimento reduzido em .review/hero-auditoria-*.png.
