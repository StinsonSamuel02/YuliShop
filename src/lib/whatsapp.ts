import type { CartItem, CheckoutDetails, StoreSettings } from '../types/product'

const formatMoney = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat('es-CU', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
  } catch {
    return new Intl.NumberFormat('es-CU', { style: 'currency', currency: 'CUP', maximumFractionDigits: 0 }).format(amount)
  }
}

export function getWhatsAppNumber(phone: string) {
  return phone.replace(/\D/g, '')
}

export function buildHelpMessage(settings: StoreSettings) {
  const template = settings.help_message_template.trim() || 'Hola, necesito ayuda con mi compra.'
  return template.replaceAll('{{store_name}}', settings.store_name).replaceAll('{{phone}}', settings.contact_phone)
}

export function buildPurchaseMessage(settings: StoreSettings, items: CartItem[], total: number, details?: CheckoutDetails, discountAmount = 0) {
  const itemList = items.map((item) => `- ${item.name} x ${item.quantity} - ${formatMoney(item.price * item.quantity, item.currency)}`).join('\n')
  const productsSection = `Productos del pedido:\n${itemList}`
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const totalSection = discountAmount > 0
    ? `Subtotal: ${formatMoney(subtotal, settings.currency)}\nCup\u00f3n ${details?.couponCode ?? ''}: -${formatMoney(discountAmount, settings.currency)}\nTotal: ${formatMoney(total, settings.currency)}`
    : `Total: ${formatMoney(total, settings.currency)}`
  const orderSection = `${productsSection}\n\n${totalSection}`
  const template = (settings.purchase_message_template.trim() || 'Hola, quiero realizar este pedido en {{store_name}}.')
    .replaceAll('{{store_name}}', settings.store_name)
    .replaceAll('{{phone}}', settings.contact_phone)
  const markers = /\{\{(items|products|total|order|customer_details|customer_name|customer_phone|delivery_address|coupon_code)\}\}/g
  const usedMarkers = [...template.matchAll(markers)].map((match) => match[1])
  const customerSection = details ? [
    'Datos de entrega:',
    `Nombre: ${details.customerName}`,
    `Tel\u00e9fono: ${details.phone}`,
    `Direcci\u00f3n: ${details.address}`,
    details.couponCode ? `Cup\u00f3n: ${details.couponCode}` : '',
  ].filter(Boolean).join('\n') : ''
  const markerValues: Record<string, string> = {
    items: productsSection,
    products: productsSection,
    total: totalSection,
    order: orderSection,
    customer_details: customerSection,
    customer_name: details?.customerName ?? '',
    customer_phone: details?.phone ?? '',
    delivery_address: details?.address ?? '',
    coupon_code: details?.couponCode ?? '',
  }
  let message = template.replace(markers, (_match, marker: string) => markerValues[marker] ?? '')
  if (!usedMarkers.includes('order')) {
    if (!usedMarkers.some((marker) => marker === 'items' || marker === 'products')) message += `\n\n${productsSection}`
    if (!usedMarkers.includes('total')) message += `\n\n${totalSection}`
  }
  if (details && !usedMarkers.includes('customer_details')) {
    const lines = [
      !usedMarkers.includes('customer_name') ? `Nombre: ${details.customerName}` : '',
      !usedMarkers.includes('customer_phone') ? `Tel\u00e9fono: ${details.phone}` : '',
      !usedMarkers.includes('delivery_address') ? `Direcci\u00f3n: ${details.address}` : '',
      details.couponCode && !usedMarkers.includes('coupon_code') ? `Cup\u00f3n: ${details.couponCode}` : '',
    ].filter(Boolean)
    if (lines.length) message += `\n\nDatos de entrega:\n${lines.join('\n')}`
  }
  return message
}

export function createWhatsAppUrl(phone: string, message: string) {
  const number = getWhatsAppNumber(phone)
  if (!number) return null
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
