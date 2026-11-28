import type { CartItem, StoreSettings } from '../types/product'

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

export function buildPurchaseMessage(settings: StoreSettings, items: CartItem[], total: number) {
  const itemList = items.map((item) => `• ${item.name} × ${item.quantity} — ${formatMoney(item.price * item.quantity, item.currency)}`).join('\n')
  const productsSection = `Productos del pedido:\n${itemList}`
  const totalSection = `Total: ${formatMoney(total, settings.currency)}`
  const orderSection = `${productsSection}\n\n${totalSection}`
  const template = (settings.purchase_message_template.trim() || 'Hola, quiero realizar este pedido en {{store_name}}.')
    .replaceAll('{{store_name}}', settings.store_name)
    .replaceAll('{{phone}}', settings.contact_phone)
  const markers = /\{\{(items|products|total|order)\}\}/g
  const usedMarkers = [...template.matchAll(markers)].map((match) => match[1])
  let message = template.replace(markers, (_match, marker: string) => {
    if (marker === 'items' || marker === 'products') return productsSection
    if (marker === 'total') return totalSection
    return orderSection
  })
  if (!usedMarkers.includes('order')) {
    if (!usedMarkers.some((marker) => marker === 'items' || marker === 'products')) message += `\n\n${productsSection}`
    if (!usedMarkers.includes('total')) message += `\n\n${totalSection}`
  }
  return message
}

export function createWhatsAppUrl(phone: string, message: string) {
  const number = getWhatsAppNumber(phone)
  if (!number) return null
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
