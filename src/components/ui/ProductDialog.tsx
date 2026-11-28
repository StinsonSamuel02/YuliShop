import { CheckCircle2, Heart, Share2, ShoppingBag, Star, X } from 'lucide-react'
import { useEffect } from 'react'
import type { Product } from '../../types/product'

type Props = {
  product: Product | null
  favorite: boolean
  onClose: () => void
  onAdd: (product: Product) => void
  onToggleFavorite: (product: Product) => void
  onShare: (product: Product) => void
}
const money = (value: number) => new Intl.NumberFormat('es-CU', { style: 'currency', currency: 'CUP', maximumFractionDigits: 0 }).format(value)

export function ProductDialog({ product, favorite, onClose, onAdd, onToggleFavorite, onShare }: Props) {
  useEffect(() => {
    if (!product) return
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKeyDown)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', handleKeyDown) }
  }, [product, onClose])

  return <div className={`modal product-modal ${product ? 'open' : ''}`} aria-hidden={!product}>
    {product && <>
      <button className="modal__overlay" onClick={onClose} aria-label="Cerrar detalles del producto" />
      <article className="product-modal__card" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <button className="icon-button product-modal__close" type="button" onClick={onClose} aria-label="Cerrar"><X /></button>
        <div className="product-modal__gallery"><img src={product.image} alt={product.name} />{product.badge && <span>{product.badge}</span>}</div>
        <div className="product-modal__content">
          <span className="product-category">{product.category}</span>
          <h2 id="product-modal-title">{product.name}</h2>
          <div className="product-modal__rating" aria-label="Producto destacado">
            <span aria-hidden="true"><Star/><Star/><Star/><Star/><Star/></span>
            <small>Selecci&oacute;n destacada</small>
          </div>
          <div className="product-modal__price"><strong>{money(product.price)}</strong>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div>
          <p>{product.description}</p>
          <div className="product-modal__stock"><CheckCircle2/><span>Disponible para encargo</span></div>
          <div className="product-modal__actions">
            <button className="product-detail-icon" type="button" onClick={() => onShare(product)} aria-label="Compartir producto" title="Compartir"><Share2 /></button>
            <button className={`product-detail-icon ${favorite ? 'is-favorite' : ''}`} type="button" onClick={() => onToggleFavorite(product)} aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'} aria-pressed={favorite} title={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}><Heart /></button>
            <button className="button button--primary product-add-button" type="button" onClick={() => onAdd(product)}><span>Agregar</span><ShoppingBag /></button>
          </div>
        </div>
      </article>
    </>}
  </div>
}
