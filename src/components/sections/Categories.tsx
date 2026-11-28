import { Armchair, Baby, BookOpen, CookingPot, Grid2X2, Headphones, House, Shapes, Shirt, Sparkles, Watch } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Category } from '../../types/product'
import { ImageWithSkeleton } from '../ui/ImageWithSkeleton'

const icons: Record<string, LucideIcon> = { Shirt, House, CookingPot, Sparkles, Headphones, Shapes, Armchair, BookOpen, Baby, Watch }
type Props = { categories: Category[]; active: string; loading: boolean; onChange: (id: string) => void }
export function Categories({ categories, active, loading, onChange }: Props) {
  return <section className="section" id="categories"><div className="container"><div className="section-heading"><div><span className="section-kicker">Encuentra lo que necesitas</span><h2>Compra por categor&iacute;a</h2></div><a href="#catalog">Ver todas &rarr;</a></div><div className="categories">
    <button className={`category-card ${active === 'all' ? 'active' : ''}`} onClick={() => onChange('all')}><div className="category-card__icon"><Grid2X2 /></div><strong>Todos</strong></button>
    {loading ? Array.from({ length: 5 }, (_, i) => <div className="category-card-skeleton" key={i}><i/><b/></div>) : categories.filter(category => category.is_active).map(category => {
      const Icon = icons[category.icon_name] ?? Shapes
      return <button key={category.id} className={`category-card ${active === category.id ? 'active' : ''}`} onClick={() => onChange(category.id)}>
        <div className="category-card__icon">{category.image_url ? <ImageWithSkeleton className="category-card__image" src={category.image_url} alt=""/> : <Icon/>}</div><strong>{category.name}</strong>
      </button>
    })}
  </div></div></section>
}
