export const siteConfig = {
  whatsapp: '5547991509369',
  projectUrl: 'https://1lavanderiaitaipu.com.br/niteroi/',
  instagramUrl: 'https://www.instagram.com/1lavanderiaexpress.niteroi/',
  googleProfileUrl: 'https://share.google/iksnz6hpnCLZjaRYJ',
  messages: {
    proposal: 'Olá, equipe da Impulse IA! Gostaria de uma proposta para fortalecer a presença digital da minha lavanderia.',
    monthly: 'Olá, equipe da Impulse IA! Quero saber mais sobre a contratação de gestão mensal para minha lavanderia.',
    payment: 'Olá, equipe da Impulse IA! Tenho dúvidas sobre as formas de pagamento e o parcelamento da implantação.',
    questions: 'Olá, equipe da Impulse IA! Gostaria de tirar dúvidas sobre os serviços para lavanderias self-service.',
    neighborhood: 'Olá, equipe da Impulse IA! Quero garantir a exclusividade do meu bairro para minha lavanderia. Gostaria de consultar a disponibilidade e contratar os serviços. Minha cidade e bairro são:',
  },
  terms: {
    implementation: 'Valores por loja, com implantação única. Domínio, anúncios e serviços de terceiros são pagos à parte.',
    monthlyMinimum: 'Contrato mínimo de seis meses',
    monthly: 'para gestão de tráfego pago. É nessa contratação que criamos e configuramos as campanhas nas plataformas escolhidas e acompanhamos os resultados. A verba de anúncios é paga separadamente pelo cliente.',
    installment: 'O parcelamento tem acréscimo. Os valores em 10x consideram a taxa de 11,06% da operadora como referência e estão sujeitos à confirmação da taxa real.',
  },
}

export const implementationPlans = [
  { id: 'site', name: 'Site Essencial', price: 790, installment: 88.82, description: 'Apresente sua lavanderia com um site profissional e acompanhe as visitas que ele recebe.', features: ['Site adaptado ao celular e ao computador', 'Fotos, serviços e horários', 'Localização e botões de contato', 'Instalação do Pixel da Meta', 'Instalação do Google Tag Manager (GTM)', 'Instalação do Google Analytics 4'] },
  { id: 'google', name: 'Site + Perfil da Empresa no Google', price: 990, installment: 111.31, description: 'Combine seu site com um perfil bem cuidado no Google para ajudar mais pessoas a encontrar sua lavanderia.', features: ['Tudo do Site Essencial', 'Organização e configuração do perfil no Google', 'SEO local: ajustes para buscas na sua região', 'Criação e organização de imagens', 'Preparação das postagens iniciais', 'Configuração para medir as ações no perfil', 'Integração do perfil com o site e as ferramentas de medição'] },
  { id: 'social', name: 'Site + Redes Sociais', price: 1090, installment: 122.55, description: 'Mostre uma lavanderia bem apresentada no site, no Instagram e no Facebook, com identidade e informações alinhadas.', features: ['Tudo do Site Essencial', 'Personalização do Instagram e do Facebook', 'Fotos de perfil e capas padronizadas', 'Organização das informações e dos contatos', 'Links entre o site e as redes sociais'] },
  { id: '360', name: 'Presença Digital 360°', price: 1290, installment: 145.04, description: 'Conecte seu site, o perfil no Google e as redes sociais para que o cliente reconheça sua loja e encontre as informações certas em cada canal.', features: ['Tudo do Site + Perfil da Empresa no Google', 'Personalização do Instagram e do Facebook', 'Fotos de perfil, capas e informações padronizadas', 'Links de contato conectados ao site', 'Identidade e informações alinhadas entre os canais'] },
  { id: 'complete', name: 'Aceleração Digital Completa', price: 1490, installment: 167.53, description: 'Sua presença digital completa, com o site configurado para medir ações e enviar dados de conversão ao Google e à Meta.', features: ['Tudo da Presença Digital 360°', 'Configuração dos eventos da Meta no site', 'Tags e eventos do site via GTM e Google Analytics 4', 'Instalação e configuração da API de Conversões da Meta', 'Ajustes para evitar a contagem duplicada de eventos', 'Medição de cliques no WhatsApp e pedidos de rota', 'Testes para conferir o envio correto dos dados'], scopeNote: 'Este pacote prepara o site. A criação e a configuração das campanhas no Google Ads e no Meta Ads fazem parte da gestão mensal, contratada à parte.', featured: true },
]
export const monthlyPlans = [
  { id: 'ads', name: 'Google Ads +', nameDetail: 'Perfil da Empresa no Google', price: 497, description: 'Criamos e gerenciamos suas campanhas no Google. Otimizamos o perfil da loja, com quatro publicações e um relatório de resultados por mês.' },
  { id: 'ads-meta', name: 'Google Ads + Meta Ads', price: 747, description: 'Criamos e gerenciamos suas campanhas no Google e na Meta, com ajustes, relatórios e até duas novas imagens para anúncios por mês.' },
  { id: 'content', name: 'Conteúdo para Redes Sociais', price: 247, addon: true, description: 'Mantenha o perfil atualizado com quatro publicações em imagem por mês, com legendas e agendamento.' },
]
export const brl = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: value % 1 ? 2 : 0 })
export const commercialPhoneLabel = () => siteConfig.whatsapp.replace(/^(\d{2})(\d{2})(\d{5})(\d{4})$/, '+$1 ($2) $3-$4')
export function whatsappUrl(message: string) {
  return /^\d{12,15}$/.test(siteConfig.whatsapp) ? `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}` : null
}
export function planMessage(plan: typeof implementationPlans[number]) {
  return `Olá, equipe da Impulse IA! Tenho interesse no plano ${plan.name}, por ${brl(plan.price)} à vista por unidade. Gostaria de conversar sobre minha lavanderia.`
}
