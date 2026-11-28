import { ArrowRight } from 'lucide-react'
import type { Promotion } from '../../types/product'
export function Promo({ promotions, loading }: { promotions: Promotion[]; loading: boolean }) {
  const items=promotions.filter(item=>item.is_active&&item.placement==='home_feature').sort((a,b)=>a.sort_order-b.sort_order)
  return <section className="promo" id="offers"><div className="container promo__grid">{loading?Array.from({length:2},(_,i)=><div className="promo-skeleton" key={i}/>):items.map((item,index)=><article key={item.id} className={`promo-card ${index%2?'promo-card--cream':'promo-card--purple'}`} style={item.image_url?{backgroundImage:`linear-gradient(90deg, rgba(35,22,54,.75), transparent 90%), url("${item.image_url}")`}:undefined}><div><span className="eyebrow">{item.discount_percent?`-${Number(item.discount_percent)}%`:item.name}</span><h3>{item.headline}</h3><p>{item.description}</p><a href={item.destination_url}>Descubrir <ArrowRight/></a></div></article>)}</div></section>
}
