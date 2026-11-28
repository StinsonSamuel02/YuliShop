import { ArrowRight, Menu, Search, ShoppingBag, UserRound } from 'lucide-react'
import { useState } from 'react'

type Props = { count: number; total: string; onCart: () => void; onSearch: (value: string) => void }
export function Header({ count, total, onCart, onSearch }: Props) {
  const [query, setQuery] = useState('')
  const [menu, setMenu] = useState(false)
  return <><div className="announcement"><div className="container announcement__inner"><p>Entregas dentro del municipio Holguín</p><div className="announcement__links"><span>Compra fácil · Atención cercana</span></div></div></div>
    <header className="header"><div className="container header__main">
      <button className="icon-button menu-toggle" aria-label="Abrir menú" onClick={() => setMenu(!menu)}><Menu /></button>
      <a className="brand" href="#inicio" aria-label="YULISHOP, inicio"><span className="brand__mark">Y</span><span>YULISHOP</span></a>
      <form className="search" role="search" onSubmit={e => { e.preventDefault(); onSearch(query) }}><Search /><label className="sr-only" htmlFor="searchInput">Buscar productos</label><input id="searchInput" value={query} onChange={e => { setQuery(e.target.value); onSearch(e.target.value) }} type="search" placeholder="Buscar productos..."/><button aria-label="Buscar"><ArrowRight /></button></form>
      <nav className="header-actions" aria-label="Acciones rápidas"><button className="header-action" type="button"><UserRound /><span><small>Mi cuenta</small>Acceder</span></button><button className="header-action header-cart" type="button" onClick={onCart}><span className="header-cart__icon"><ShoppingBag /><span className="cart-count">{count}</span></span><span><small>Mi carrito</small><strong>{total}</strong></span></button></nav>
    </div><div className={`mobile-menu ${menu ? 'open' : ''}`}><nav className="container mobile-menu__nav" aria-label="Navegación móvil">{[['Inicio','#inicio'],['Catálogo','#catalog'],['Ofertas','#offers'],['Novedades','#new']].map(([label,href])=><a key={href} onClick={()=>setMenu(false)} href={href}>{label}</a>)}</nav></div></header></>
}
