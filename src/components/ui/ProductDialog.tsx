import { CheckCircle2, CircleX, Heart, Minus, Plus, Share2, ShoppingBag, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ImageWithSkeleton } from './ImageWithSkeleton'
import type { Product } from '../../types/product'

type Props = {
  product: Product | null
  favorite: boolean
  maxQuantity: number
  onClose: () => void
  onAdd: (product: Product, quantity: number) => void
  onToggleFavorite: (product: Product) => void
  onShare: (product: Product) => void
}
const money = (value: number) => new Intl.NumberFormat('es-CU', { style: 'currency', currency: 'CUP', maximumFractionDigits: 0 }).format(value)

export function ProductDialog({ product, favorite, maxQuantity, onClose, onAdd, onToggleFavorite, onShare }: Props) {
  const [selectingQuantity, setSelectingQuantity] = useState(false)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    if (!product) return
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKeyDown)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', handleKeyDown) }
  }, [product, onClose])

  useEffect(() => {
    setSelectingQuantity(false)
    setQuantity(1)
  }, [product?.id])

  useEffect(() => {
    if (maxQuantity > 0) setQuantity((current) => Math.min(current, maxQuantity))
  }, [maxQuantity])

  return <div className={`modal product-modal ${product ? 'open' : ''}`} aria-hidden={!product}>
    {product && <>
      <button className="modal__overlay" onClick={onClose} aria-label="Cerrar detalles del producto" />
      <article className="product-modal__card" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
        <button className="icon-button product-modal__close" type="button" onClick={onClose} aria-label="Cerrar"><X /></button>
        <div className="product-modal__gallery"><img className="product-modal__gallery-backdrop" src={product.image} alt="" aria-hidden="true" onError={(event)=>event.currentTarget.remove()}/><ImageWithSkeleton className="product-modal__gallery-image" src={product.image} alt={product.name} loading="eager"/>{product.badge && <span className="product-modal__badge">{product.badge}</span>}</div>
        <div className="product-modal__content">
          <span className="product-category">{product.category}</span>
          <h2 id="product-modal-title">{product.name}</h2>
          <div className="product-modal__rating" aria-label="Producto destacado">
            <span aria-hidden="true"><Star/><Star/><Star/><Star/><Star/></span>
            <small>Selecci&oacute;n destacada</small>
          </div>
          <div className="product-modal__price"><strong>{money(product.price)}</strong>{product.oldPrice && <del>{money(product.oldPrice)}</del>}</div>
          <p>{product.description}</p>
          <div className={`product-modal__stock ${maxQuantity <= 0 ? 'unavailable' : maxQuantity <= 3 ? 'limited' : ''}`}>{maxQuantity <= 0 ? <CircleX/> : <CheckCircle2/>}<span>{maxQuantity <= 0 ? 'Sin unidades disponibles' : maxQuantity <= 3 ? `Quedan ${maxQuantity} unidades` : `${maxQuantity} disponibles`}</span></div>
          <div className={`product-modal__actions ${selectingQuantity?'product-modal__actions--selecting':''}`}>
            <button className="product-detail-icon" type="button" onClick={() => onShare(product)} aria-label="Compartir producto" title="Compartir"><Share2 /></button>
            <button className={`product-detail-icon ${favorite ? 'is-favorite' : ''}`} type="button" onClick={() => onToggleFavorite(product)} aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'} aria-pressed={favorite} title={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}><Heart /></button>
            {!selectingQuantity ? <button className="button button--primary product-add-button" type="button" disabled={maxQuantity <= 0} onClick={() => { setQuantity(1); setSelectingQuantity(true) }}><span>{maxQuantity <= 0 ? 'Agotado' : 'Agregar'}</span><ShoppingBag /></button> : <>
              <div className="product-quantity-control" aria-label="Cantidad a agregar">
                <button type="button" onClick={() => setQuantity((current) => Math.max(1, current - 1))} disabled={quantity <= 1} aria-label="Reducir cantidad"><Minus /></button>
                <output aria-live="polite">{quantity}</output>
                <button type="button" onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))} disabled={quantity >= maxQuantity} aria-label="Aumentar cantidad"><Plus /></button>
              </div>
              <button className="button button--primary product-add-button" type="button" disabled={maxQuantity <= 0} onClick={() => { onAdd(product, quantity); setSelectingQuantity(false) }}><span>Añadir</span><ShoppingBag /></button>
            </>}
          </div>
        </div>
      </article>
    </>}
  </div>
}
