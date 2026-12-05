# Impulse IA Digital · Presença digital para lavanderias

Site comercial de página única em português, com portfólio interativo, planos, perguntas frequentes e contato pelo WhatsApp. O HTML de produção é gerado no build. React ativa a navegação e os efeitos no navegador.

## Executar localmente

Use Node.js 24 e pnpm 11.25.0, a versão declarada no package.json.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

A prévia de desenvolvimento costuma abrir em http://127.0.0.1:5173.

## Onde editar

| Arquivo ou pasta | Conteúdo |
| --- | --- |
| src/App.tsx | Hero, navegação e inicialização de movimento |
| src/CommercialSections.tsx | Seções comerciais, galeria e perguntas frequentes |
| src/EcosystemSection.tsx | Abertura do ecossistema: ferramentas conectadas ao site e à lavanderia |
| src/ToolExplanations.tsx | Cinco explicações das ferramentas, com rolagem vertical e efeitos leves |
| src/ProblemSection.tsx | Jornada interativa de três etapas com vídeos no celular |
| src/impulse-hero.css | Hero desktop/mobile e navbar flutuante em cápsula |
| src/hero-signature.css | Cenário iluminado da Hero, cartões, luz ao mouse e espaçamentos |
| src/itaipu-typography.css | Clash Display Semibold nos títulos e Archivo nos textos, como na referência Itaipu |
| src/siteConfig.ts | Preços, serviços, condições e links comerciais |
| src/*.css | Estilos da página e arquivos específicos por seção |
| public/assets e public/portfolio | Imagens, fonte e capturas servidas pelo site |
| scripts/ | Pré-renderização, pacote estático e validação |

Stack: React, TypeScript, Vite, Tailwind CSS, GSAP/ScrollTrigger, Lenis, Motion e Lucide. As animações existentes usam CSS e essas bibliotecas. src/analytics.ts mantém o evento local legado; src/siteTracking.ts envia os eventos de negócio à dataLayer do GTM. O Pixel é administrado pelo GTM, e a CAPI pelo Worker, habilitada somente com segredo configurado. Consulte [o guia de rastreamento](output/tracking/LEIA-ME.md) para ativação e testes.

## Produção

```sh
pnpm production
pnpm exec vite preview --outDir site-producao --host 127.0.0.1
```

O build cria dist, pré-renderiza o HTML, e monta site-producao apenas com recursos referenciados e arquivos técnicos. As referências e mídias de origem permanecem intactas. Se já existir uma pasta site-producao, a anterior vai para .review antes da substituição. Quando adicionar recursos com nomes montados dinamicamente, verifique se aparecem em .review/production-inventory.json e execute o teste de navegação.

Defina a variável SITE_URL com a URL HTTPS final, incluindo o subdiretório se existir, antes de gerar o pacote publicado. Exemplo em PowerShell:

```powershell
$env:SITE_URL = 'https://seu-dominio.com.br/'
pnpm production
```

Com SITE_URL, o build acrescenta canonical, URL e imagem social absolutas, sitemap.xml e sua referência no robots.txt. Sem ela, gera HTML e robots.txt sem escolher um domínio. O build usa caminhos relativos e foi testado também sob um subdiretório.

## Publicar e atualizar

1. Versione o código-fonte e pnpm-lock.yaml no GitHub. O .gitignore deixa de fora arquivos locais, referências e resultados de build.
2. A implantação atual usa Cloudflare Workers Builds, Worker impulseia-digital. Configure Node.js 24, build pnpm production e deploy com wrangler deploy, usando wrangler.jsonc. A pasta site-producao contém os assets; worker/index.mjs atende as rotas da CAPI. Hospedagem apenas estática não executa essas rotas.
3. Configure SITE_URL depois de escolher o endereço definitivo. Gere uma nova versão e verifique as URLs públicas, o sitemap, os redirecionamentos e os links de atendimento.
4. Para atualizar, edite src ou public e gere novamente. Em implantação conectada ao GitHub, o push autorizado na branch configurada dispara o novo build. Em upload manual, envie a nova pasta de produção.

O pacote é estático e tecnicamente compatível com GitHub Pages, sujeito às [restrições de uso comercial do serviço](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Consulte as [instruções de integração Git do Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/git-integration/).

## Testes de qualidade

- pnpm production executa TypeScript, Vite e pré-renderização.
- node scripts/smoke.mjs testa a pasta publicada com Chromium. Defina CHROME_PATH se necessário. Instale playwright-core em .review/browser-tools ou configure PLAYWRIGHT_MODULE com o caminho ao index.mjs. Para incluir a revisão WCAG automatizada, instale axe-core em .review/audit-tools.
- node scripts/lighthouse.mjs site-producao final mede perfis mobile e desktop em HTTP local com compressão. Instale lighthouse em .review/audit-tools ou configure LIGHTHOUSE_CLI com o caminho da CLI. Os relatórios JSON ficam em .review.
- pnpm audit consulta avisos de segurança das dependências.
- Após publicar, rode o [PageSpeed Insights](https://pagespeed.web.dev/?hl=pt) na URL definitiva e confira a navegação e a rolagem em aparelhos Android e iPhone reais.

Consulte AUDITORIA.md para os resultados, limitações e inventário.
