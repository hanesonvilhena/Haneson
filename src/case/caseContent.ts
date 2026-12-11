import { siteConfig, whatsappUrl } from '../siteConfig'

export const caseInfo = {
  id: 'itaipu', path: '/case-itaipu/', url: 'https://impulseiadigital.com.br/case-itaipu/',
  title: 'ImpulseIA | Case #1 Lavanderia Express Itaipu',
  description: 'Site, Instagram, perfil no Google e relatório da unidade de Itaipu. O case da ImpulseIA em poucos cliques.',
  client: '#1 Lavanderia Express Itaipu',
  website: 'https://1lavanderiaitaipu.com.br/niteroi/', google: siteConfig.googleProfileUrl,
  instagram: siteConfig.instagramUrl,
  contact: whatsappUrl('Olá, equipe da Impulse IA! Vi o case da Lavanderia Express Itaipu e gostaria de um orçamento para minha lavanderia.')!,
  platform: whatsappUrl('Olá, Haneson! Conheci o case de Itaipu e tenho interesse na futura plataforma da ImpulseIA para lavanderias. Gostaria de conhecer a proposta e acompanhar o desenvolvimento.')!,
}
export const caseAsset = (file: string) => '/assets/' + encodeURIComponent(file).replaceAll('%2F', '/')
export const caseMedia = (file: string) => '/portfolio/' + encodeURIComponent(file).replaceAll('%2F', '/')
export const caseVideos = {
  report: { file: 'report-scroll.mp4', poster: 'report-scroll-poster.jpg', label: 'Relatório mensal da unidade, já apresentado no portfólio institucional', height: 1060 },
}
export const caseEvents = ['click_planos_impulseia', 'view_case_itaipu', 'click_site_lavanderia', 'click_instagram_lavanderia', 'click_perfil_google', 'view_relatorios', 'open_relatorios', 'case_video_start', 'case_video_progress', 'case_video_complete', 'view_sistema_impulseia', 'scroll_25', 'scroll_50', 'scroll_75', 'scroll_90'] as const
export type CaseEvent = typeof caseEvents[number]

