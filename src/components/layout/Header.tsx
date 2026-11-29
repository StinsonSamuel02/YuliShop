import { ArrowRight, Menu, Search, ShoppingBag } from 'lucide-react'
import { useState } from 'react'

type Props = { count: number; total: string; deliveryArea: string; onCart: () => void; onSearch: (value: string) => void }
export function Header({ count, total, deliveryArea, onCart, onSearch }: Props) {
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState(false)
  return <><div className="announcement"><div className="container announcement__inner"><p>Entregas dentro de {deliveryArea}</p><div className="announcement__links"><span>Compra f&aacute;cil &middot; Atenci&oacute;n cercana</span></div></div></div>
    <header className="header"><div className="container header__main">
      <button className="icon-button menu-toggle" aria-label="Abrir men&uacute;" onClick={() => setMenu(!menu)}><Menu /></button>
      <a className="brand" href="#inicio" aria-label="TiendaOnlineHLG, inicio"><span className="brand__mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8.5h14l-1.25 11h-11.5L5 8.5Z" /><path d="M8.5 8.5V6.75a3.5 3.5 0 0 1 7 0V8.5" /><path d="M9.5 12.5h5M12 12.5v3.25" /><path d="M18 3.5v3M16.5 5h3" /></svg></span><span>TiendaOnlineHLG</span></a>
      <form className="search" role="search" onSubmit={e => { e.preventDefault(); onSearch(query) }}><Search /><label className="sr-only" htmlFor="searchInput">Buscar productos</label><input id="searchInput" value={query} onChange={e => { setQuery(e.target.value); onSearch(e.target.value) }} type="search" placeholder="Buscar productos..."/><button aria-label="Buscar"><ArrowRight /></button></form>
      <nav className="header-actions" aria-label="Acciones r&aacute;pidas"><button className="header-action header-cart" type="button" onClick={onCart}><span className="header-cart__icon"><ShoppingBag /><span className="cart-count">{count}</span></span><span><small>Mi carrito</small><strong>{total}</strong></span></button></nav>
    </div><div className={`mobile-menu ${menu ? 'open' : ''}`}><nav className="container mobile-menu__nav" aria-label="Navegaci&oacute;n m&oacute;vil">{[['Inicio','#inicio'],['Cat&aacute;logo','#catalog'],['Ofertas','#offers'],['Novedades','#new']].map(([label,href])=><a key={href} onClick={()=>setMenu(false)} href={href}>{label}</a>)}</nav></div></header></>
}
