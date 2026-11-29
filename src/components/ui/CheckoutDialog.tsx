import { ArrowRight, MessageCircle, Truck, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ImageWithSkeleton } from './ImageWithSkeleton'
import type { CartItem, CheckoutDetails, CouponQuote, StoreSettings } from '../../types/product'

type Props = {
  open: boolean
  items: CartItem[]
  total: number
  settings: StoreSettings
  onClose: () => void
  onSubmit: (details: CheckoutDetails) => Promise<boolean | 'invalid_coupon'>
  onValidateCoupon: (code: string) => Promise<CouponQuote | null>
}

const money = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat('es-CU', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
  } catch {
    return new Intl.NumberFormat('es-CU', { style: 'currency', currency: 'CUP', maximumFractionDigits: 0 }).format(amount)
  }
}

export function CheckoutDialog({ open, items, total, settings, onClose, onSubmit, onValidateCoupon }: Props) {
  const [couponCode, setCouponCode] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const [couponQuote, setCouponQuote] = useState<CouponQuote | null>(null)
  const [couponValidating, setCouponValidating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const dialogRef = useRef<HTMLElement>(null)
  const submittingRef = useRef(false)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusFrame = window.requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLInputElement>('#checkout-customer-name')?.focus())
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { onClose(); return }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), textarea:not(:disabled)'))
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    window.addEventListener('keydown', onKeyDown)
    setCouponCode('')
    setCouponMessage('')
    setCouponQuote(null)
    setCouponValidating(false)
    setSubmitting(false)
    submittingRef.current = false
    setErrors({})
    return () => {
      document.body.style.overflow = previousOverflow
      window.cancelAnimationFrame(focusFrame)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  async function validateCoupon() {
    const normalized = couponCode.trim().toUpperCase()
    setCouponCode(normalized)
    setCouponQuote(null)
    if (!normalized) {
      setCouponMessage('No se aplicar\u00e1 ning\u00fan descuento.')
      return
    }
    if (!/^[A-Z0-9]{4,16}$/.test(normalized)) {
      setErrors((current) => ({ ...current, couponCode: 'Usa entre 4 y 16 letras o n\u00fameros.' }))
      return
    }
    setCouponValidating(true)
    setErrors((current) => ({ ...current, couponCode: '' }))
    try {
      const quote = await onValidateCoupon(normalized)
      if (!quote) {
        setErrors((current) => ({ ...current, couponCode: 'Este cup\u00f3n no es v\u00e1lido, est\u00e1 vencido o ya agot\u00f3 sus usos.' }))
        return
      }
      setCouponQuote(quote)
      const value = Number(quote.discount_value)
      setCouponMessage(quote.discount_type === 'percentage' ? `Cup\u00f3n aplicado: ${value}% de descuento.` : `Cup\u00f3n aplicado: ${money(Math.min(total, value), settings.currency)} de descuento.`)
    } catch {
      setErrors((current) => ({ ...current, couponCode: 'No se pudo comprobar el cup\u00f3n. Int\u00e9ntalo de nuevo.' }))
    } finally {
      setCouponValidating(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) return
    const formData = new FormData(event.currentTarget)
    const details: CheckoutDetails = {
      customerName: String(formData.get('customerName') ?? '').trim(),
      phone: String(formData.get('phone') ?? '').trim(),
      address: String(formData.get('address') ?? '').trim(),
      couponCode: couponCode.trim().toUpperCase(),
    }
    const nextErrors: Record<string, string> = {}
    if (!details.customerName) nextErrors.customerName = 'Escribe tu nombre y apellidos.'
    if (!details.phone) nextErrors.phone = 'Escribe un n\u00famero de tel\u00e9fono.'
    else if (details.phone.replace(/\D/g, '').length < 7) nextErrors.phone = 'Revisa el n\u00famero de tel\u00e9fono.'
    if (!details.address) nextErrors.address = 'Escribe la direcci\u00f3n de entrega.'
    if (details.couponCode && !/^[A-Z0-9]{4,16}$/.test(details.couponCode)) nextErrors.couponCode = 'Usa entre 4 y 16 letras o n\u00fameros.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      event.currentTarget.querySelector<HTMLInputElement | HTMLTextAreaElement>('[aria-invalid="true"]')?.focus()
      return
    }
    submittingRef.current = true
    setSubmitting(true)
    try {
      const result = await onSubmit(details)
      if (result === 'invalid_coupon') {
        setCouponQuote(null)
        setErrors((current) => ({ ...current, couponCode: 'El cup\u00f3n ya no est\u00e1 disponible. Elige otro o vuelve a validar.' }))
      }
    } catch {
      setErrors((current) => ({ ...current, submit: 'No se pudo preparar el pedido. Int\u00e9ntalo de nuevo.' }))
    } finally { submittingRef.current = false; setSubmitting(false) }
  }

  const couponDiscount = couponQuote ? Math.min(total, couponQuote.discount_type === 'percentage' ? total * Number(couponQuote.discount_value) / 100 : Number(couponQuote.discount_value)) : 0

  return <div className="modal checkout-modal open" aria-hidden="false">
    <button className="modal__overlay" type="button" onClick={onClose} aria-label="Cerrar formulario de pedido" />
    <article ref={dialogRef} className="checkout-modal__card" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle">
      <button className="icon-button checkout-modal__close" type="button" onClick={onClose} aria-label="Cerrar formulario"><X/></button>
      <form className="checkout-form" onSubmit={submit} noValidate>
        <div className="checkout-form__heading">
          <span className="section-kicker">Finalizar pedido</span>
          <h2 id="checkoutTitle">Datos de entrega</h2>
          <p>Completa tus datos. Al continuar, enviaremos el pedido por WhatsApp.</p>
        </div>
        <div className="checkout-layout">
          <div className="checkout-fields">
            <label htmlFor="checkout-customer-name">Nombre y apellidos
              <input id="checkout-customer-name" name="customerName" type="text" autoComplete="name" placeholder="Ejemplo: Ana Perez" required aria-invalid={Boolean(errors.customerName)} aria-describedby="checkout-customer-name-error" className={errors.customerName ? 'invalid' : ''}/>
              <small id="checkout-customer-name-error" className="field-error">{errors.customerName}</small>
            </label>
            <label htmlFor="checkout-phone">N&uacute;mero de tel&eacute;fono
              <input id="checkout-phone" name="phone" type="tel" autoComplete="tel" placeholder="+53 5XXX XXXX" required aria-invalid={Boolean(errors.phone)} aria-describedby="checkout-phone-error" className={errors.phone ? 'invalid' : ''}/>
              <small id="checkout-phone-error" className="field-error">{errors.phone}</small>
            </label>
            <label htmlFor="checkout-address">Direcci&oacute;n de entrega
              <textarea id="checkout-address" name="address" rows={3} autoComplete="street-address" placeholder="Calle, n&uacute;mero, edificio y referencias" required aria-invalid={Boolean(errors.address)} aria-describedby="checkout-address-error" className={errors.address ? 'invalid' : ''}/>
              <small id="checkout-address-error" className="field-error">{errors.address}</small>
            </label>
            <label htmlFor="checkout-coupon"><span className="checkout-label">Cup&oacute;n de descuento <small>(opcional)</small></span>
              <div className="coupon-code">
                <input id="checkout-coupon" name="couponCode" type="text" maxLength={16} autoCapitalize="characters" placeholder="Ejemplo: HLG10" value={couponCode} aria-invalid={Boolean(errors.couponCode)} aria-describedby="checkout-coupon-message" className={errors.couponCode ? 'invalid' : ''} onChange={(event) => { setCouponCode(event.target.value); setCouponQuote(null); setCouponMessage(''); setErrors((current) => ({ ...current, couponCode: '' })) }}/>
                <button type="button" onClick={()=>void validateCoupon()} disabled={couponValidating}>{couponValidating?'Verificando\u2026':'Validar'}</button>
              </div>
              <small id="checkout-coupon-message" className={`field-error ${couponQuote && !errors.couponCode ? 'field-success' : ''}`} aria-live="polite">{errors.couponCode || couponMessage}</small>
            </label>
          </div>
          <aside className="checkout-summary">
            <h3>Resumen del pedido</h3>
            <div>{items.map((item) => <div className="checkout-summary-item" key={item.id}>
              <ImageWithSkeleton className="checkout-summary-item__image" src={item.image} alt=""/>
              <div><h4>{item.name}</h4><span>Cantidad: {item.quantity}</span></div>
              <strong>{money(item.price * item.quantity, settings.currency)}</strong>
            </div>)}</div>
            <div className="checkout-summary__total"><span>Subtotal</span><strong>{money(total, settings.currency)}</strong></div>
            {couponQuote&&<div className="checkout-summary__discount"><span>Descuento ({couponQuote.code})</span><strong>&#8722;{money(couponDiscount, settings.currency)}</strong></div>}
            <div className="checkout-summary__total checkout-summary__grand-total"><span>Total</span><strong>{money(total-couponDiscount, settings.currency)}</strong></div>
            <p><Truck aria-hidden="true"/> Entregas en {settings.delivery_area}. El costo y el plazo se confirman antes del pago.</p>
          </aside>
        </div>
        {errors.submit&&<p className="field-error" role="alert">{errors.submit}</p>}
        <button className="button button--primary button--full checkout-submit" type="submit" disabled={submitting||couponValidating}>{submitting?'Preparando WhatsApp\u2026':'Enviar pedido por WhatsApp'} <MessageCircle/></button>
        <p className="checkout-privacy-note"><ArrowRight/> WhatsApp se abrir&aacute; con el resumen y los datos de entrega.</p>
      </form>
    </article>
  </div>
}
