export const siteConfig = {
  whatsapp: '5547991509369',
  projectUrl: 'https://hanesonvilhena.github.io/site-lavanderia/',
  instagramUrl: 'https://www.instagram.com/1lavanderiaexpress.niteroi/',
  googleProfileUrl: 'https://share.google/iksnz6hpnCLZjaRYJ',
  messages: {
    proposal: 'Olá, Haneson! Gostaria de uma proposta para fortalecer a presença digital da minha lavanderia.',
    monthly: 'Olá, Haneson! Quero saber mais sobre a contratação de gestão mensal para minha lavanderia.',
    payment: 'Olá, Haneson! Tenho dúvidas sobre as formas de pagamento e o parcelamento da implantação.',
    questions: 'Olá, Haneson! Gostaria de tirar dúvidas sobre os serviços para lavanderias self-service.',
  },
  terms: {
    implementation: 'Preços por unidade. Implantação única. Domínio, investimento em anúncios e serviços de terceiros cobrados separadamente.',
    monthlyMinimum: 'Contrato mínimo de seis meses',
    monthly: 'para gestão de tráfego pago. A verba de anúncios é paga separadamente pelo cliente. A mensalidade refere-se à prestação de serviços.',
    installment: 'O parcelamento tem acréscimo. Os valores em 10x consideram a taxa de 11,06% da operadora como referência e estão sujeitos à confirmação da taxa real.',
  },
}

export const implementationPlans = [
  { id: 'site', name: 'Site Essencial', price: 690, installment: 77.58, description: 'Dê à sua unidade um endereço próprio, com as informações que o cliente procura antes da visita.', features: ['Site responsivo', 'Fotos, serviços e horários', 'Localização e botões de contato'] },
  { id: 'google', name: 'Site + Google Maps', price: 890, installment: 100.07, description: 'Tenha um site profissional e organize as informações que os clientes consultam no Google e no Maps.', features: ['Tudo do Site Essencial', 'Organização do perfil no Google', 'Otimização inicial das informações'] },
  { id: 'social', name: 'Site + Redes Sociais', price: 990, installment: 111.32, description: 'Apresente a mesma identidade visual no seu site, no Instagram e no Facebook.', features: ['Tudo do Site Essencial', 'Identidade visual dos perfis', 'Personalização de Instagram e Facebook'] },
  { id: '360', name: 'Presença Digital 360°', price: 1190, installment: 133.80, description: 'Reúna site, Google Maps, Instagram e Facebook em um único pacote de implantação.', features: ['Site profissional', 'Otimização inicial do Google Maps', 'Personalização de Instagram e Facebook'] },
  { id: 'complete', name: 'Aceleração Digital Completa', price: 1390, installment: 156.29, description: 'Inclui o Presença Digital 360°, medição de interações e a estrutura inicial para anunciar no Google.', features: ['Tudo da Presença Digital 360°', 'Google Tag Manager e Google Analytics 4', 'Configuração de eventos e conversões', 'Estrutura inicial do Google Ads', 'Estrutura inicial do Meta Ads'], featured: true },
]
export const monthlyPlans = [
  { id: 'ads', name: 'Google Ads Local', price: 397, description: 'Acompanhamos e ajustamos suas campanhas de busca local. Você recebe um relatório mensal de desempenho.' },
  { id: 'ads-meta', name: 'Google Ads + Meta Ads', price: 647, description: 'Gerenciamos campanhas no Google e na Meta, com ajustes, relatórios e até dois novos criativos estáticos por mês.' },
  { id: 'content', name: 'Conteúdo para Redes Sociais', price: 247, addon: true, description: 'Mantenha o perfil atualizado com quatro posts estáticos por mês, com legendas e agendamento.' },
]
export const brl = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: value % 1 ? 2 : 0 })
export const commercialPhoneLabel = () => siteConfig.whatsapp.replace(/^(\d{2})(\d{2})(\d{5})(\d{4})$/, '+$1 ($2) $3-$4')
export function whatsappUrl(message: string) {
  return /^\d{12,15}$/.test(siteConfig.whatsapp) ? `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}` : null
}
export function planMessage(plan: typeof implementationPlans[number]) {
  return `Olá, Haneson! Tenho interesse no plano ${plan.name}, por ${brl(plan.price)} à vista por unidade. Gostaria de conversar sobre minha lavanderia.`
}
