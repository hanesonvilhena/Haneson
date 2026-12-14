// Approved prototype scenes; typography and card layout stay in ToolExplanations.
import './ToolScenes.css'

const scenes = [
 <>
<div className="stage site-stage" aria-label="Demonstração do site real da lavanderia e do acesso à rota">
    <div className="site-ground" aria-hidden="true"></div>
    <div className="site-device"><div className="site-address"><span>▧</span> Site da sua lavanderia <span>↗</span></div><div className="site-screen"><img src={import.meta.env.BASE_URL + "assets/ecosystem-site-mobile-2026-12-13.jpeg"} srcSet={[320,480,640].map(width=>`${import.meta.env.BASE_URL}assets/site-screen-20261214-${width}.webp ${width}w`).join(', ')+', '+import.meta.env.BASE_URL+'assets/ecosystem-site-mobile-2026-12-13.jpeg 814w'} sizes="(max-width: 800px) 150px, 220px" width="814" height="1600" alt="Site real da Lavanderia Express Itaipu com fotos, preço e botão Como chegar" loading="lazy" decoding="async"/></div></div>
    <div className="site-route" aria-hidden="true"><span>📍</span><strong>Como chegar</strong><span>↗</span><svg className="site-pointer" viewBox="0 0 28 34" width="25" height="30"><path d="M1.5 1.5V25L8 19L13 30L18 27.5L13 17L22 16Z" fill="#fff" stroke="#482361" strokeWidth="1.7" strokeLinejoin="round"/></svg></div>
   </div>
<div className="steps" aria-label="Etapas da demonstração"><span>Conhece a loja</span><span>Tira dúvidas</span><span>Traça a rota</span></div>
 </>,
 <>
<div className="stage google" aria-label="Demonstração de busca, perfil e rota">
  <div className="browser"><div className="browser-bar"><span className="dots"><i></i><i></i><i></i></span><span>Busca no Google</span><span>⌕</span></div>
   <div className="search"><span>⌕</span><span>lavanderia perto de mim</span><i></i></div>

   <div className="business"><img src={import.meta.env.BASE_URL + "assets/lavanderia-storefront.webp"} alt="" width="900" height="900" loading="lazy" decoding="async"/><div><strong>Sua lavanderia</strong><span className="stars">★★★★★</span><small>Aberto · veja como chegar</small></div><span className="verified">✓</span></div>
   <div className="route-button">➤ <span>Como chegar</span><span>↗</span></div>
   <div className="map"><svg viewBox="0 0 320 126" aria-hidden="true"><path d="M0 26H320M0 88H320M57 0V126M230 0V126" className="streets"/><path d="M49 103V58Q49 50 58 50H205Q217 50 217 38V24" className="route"/><circle cx="49" cy="103" r="6" fill="#4285f4"/><circle cx="217" cy="24" r="9" fill="#6425c5"/></svg><span>📍 Sua lavanderia</span></div>
  </div><span className="cursor" aria-hidden="true">➤</span>
 </div>
<div className="steps" aria-label="Etapas da demonstração"><span>Busca</span><span>Perfil</span><span>Rota</span></div>
 </>,
 <>
<div className="stage social" aria-label="Demonstração de publicações, interesse e localização">
  <div className="social-window"><div className="social-profile"><span className="avatar">🧺</span><div><strong>Sua lavanderia</strong></div><span>•••</span></div>

   <div className="posts"><div><img src={import.meta.env.BASE_URL + "portfolio/instagram-atual-2.jpg"} alt="" width="862" height="1600" loading="lazy" decoding="async"/></div><div className="post-main"><img src={import.meta.env.BASE_URL + "assets/lavanderia-storefront.webp"} alt="" width="900" height="900" loading="lazy" decoding="async"/><i>♥</i></div></div>
   <div className="social-actions"><span className="heart">♡</span><span>♧</span><span>➤</span><span>♧</span></div>
  </div><div className="location-chip">📍 <strong>Ver localização</strong> ↗</div>
 </div>
<div className="steps" aria-label="Etapas da demonstração"><span>Publicações</span><span>Interesse</span><span>Localização</span></div>
 </>,
 <>
<div className="stage ads" aria-label="Demonstração de anúncio, clique e visita ao site">
  <div className="ad-audience"><div className="audience-orbit"></div><span className="person p1">👩🏽</span><span className="person p2">👨🏻</span><span className="person p3">👩🏼</span></div>
  <div className="ad-window"><div className="ad-top"><span className="mini-avatar">🧺</span><div><strong>Sua lavanderia</strong><small>Patrocinado · exemplo</small></div><span>•••</span></div><div className="ad-art"><span>Mais tempo<br/>para você.</span><img src={import.meta.env.BASE_URL + "assets/lavanderia-storefront.webp"} alt="" width="900" height="900" loading="lazy" decoding="async"/></div><div className="ad-bottom"><div><strong>Uma lavanderia perto de você.</strong></div><span className="ad-cta">Conhecer ↗<span className="ad-pointer" aria-hidden="true"><svg viewBox="0 0 28 34" width="28" height="34"><path d="M1.5 1.5V25L8 19L13 30L18 27.5L13 17L22 16Z" fill="#fff" stroke="#482361" strokeWidth="1.7" strokeLinejoin="round"/></svg></span></span></div></div>
  <div className="toast a-toast">🌐 <span><strong>Seu site. Como chegar.</strong></span></div>
 </div>
<div className="steps" aria-label="Etapas da demonstração"><span>Na região</span><span>Clique</span><span>Seu site</span></div>
 </>,
 <>
<div className="stage results" aria-label="Exemplo ilustrativo de leitura de cliques e pedidos de rota">
  <div className="dashboard"><div className="dash-top"><strong>O caminho até sua loja</strong><span>Exemplo ilustrativo</span></div><div className="metrics"><div><span>🧭 Pedidos de rota</span><strong>12</strong></div><div><span>🌐 Visitas ao site</span><strong>28</strong></div></div><div className="chart"><div className="grid-lines"></div><svg viewBox="0 0 320 84" aria-hidden="true"><path className="chart-area" d="M0 76L42 65L80 71L130 43L178 49L220 23L270 31L320 8V84H0Z"/><path className="chart-line" d="M0 76L42 65L80 71L130 43L178 49L220 23L270 31L320 8"/></svg></div></div>
  <div className="event e1">📍 <span><strong>Pedido de rota registrado</strong></span><b>✓</b></div><div className="event e2">🔎 <span><strong>Acompanhar para ajustar</strong></span><b>✓</b></div>
 </div>
<div className="steps" aria-label="Etapas da demonstração"><span>Registrar</span><span>Entender</span><span>Ajustar</span></div>
 </>,
]

export default function ToolScene({ index }: { index: number }) {
 return <div className="td-root">{scenes[index]}</div>
}
