import { BadgeCheck, Headphones, RotateCcw, Truck } from 'lucide-react'
const items = [[Truck,'Entrega disponible','Municipio Holguín'],[BadgeCheck,'Compra segura','Atención confiable'],[Headphones,'Atención personalizada','Te ayudamos a elegir'],[RotateCcw,'Pedidos flexibles','Gestión directa']] as const
export function Benefits() { return <section className="benefits" aria-label="Beneficios"><div className="container benefits__grid">{items.map(([Icon,title,sub])=><article key={title}><Icon/><div><strong>{title}</strong><span>{sub}</span></div></article>)}</div></section> }
