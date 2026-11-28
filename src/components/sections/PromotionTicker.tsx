import type { Promotion } from '../../types/product'
export function PromotionTicker({ promotions, loading }: { promotions: Promotion[]; loading: boolean }) {
  const promo=promotions.filter(item=>item.is_active&&item.placement==='top_banner').sort((a,b)=>a.sort_order-b.sort_order)[0]
  if (!loading&&!promo) return null
  return <a className="promotion-ticker" href={promo?.destination_url??'#offers'}>{loading?<span className="promotion-ticker__skeleton"/>:<><span className="promotion-ticker__spark">&#10022;</span><span>{promo?.headline}</span><span className="promotion-ticker__link">Ver oferta &rarr;</span></>}</a>
}
