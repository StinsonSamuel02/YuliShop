export type ProductStatus = 'active' | 'draft' | 'archived'
export type Product = {
  id: string
  name: string
  slug: string
  sku: string
  categoryId: string | null
  category: string
  description: string
  price: number
  oldPrice: number | null
  currency: string
  inventoryQuantity: number
  status: ProductStatus
  image: string
  images: string[]
  badge: string | null
  isFeatured: boolean
}
export type CartItem = Product & { quantity: number }
export type CheckoutDetails = {
  customerName: string
  phone: string
  address: string
  couponCode: string
}
export type CouponQuote = {
  code: string
  discount_type: 'percentage' | 'fixed_amount'
  discount_value: number | string
  remaining_uses: number | null
  expires_at: string | null
}
export type Category = {
  id: string
  name: string
  slug: string
  description: string
  icon_name: string
  image_url: string | null
  sort_order: number
  is_active: boolean
  seo_title: string | null
  seo_description: string | null
}
export type ProductRow = {
  id: string
  name: string
  slug: string
  sku: string
  category_id: string | null
  description: string
  unit_price: number | string
  compare_at_price: number | string | null
  currency: string
  inventory_quantity: number
  status: ProductStatus
  image_url: string
  image_gallery: string[]
  is_featured: boolean
  weight_grams: number | null
  categories: { name: string; slug: string } | null
}
export type Promotion = {
  id: string
  name: string
  slug: string
  headline: string
  description: string
  placement: 'top_banner' | 'home_feature'
  discount_percent: number | string | null
  image_url: string | null
  destination_url: string
  starts_at: string | null
  ends_at: string | null
  sort_order: number
  is_active: boolean
}
export type StoreSettings = {
  id: number
  store_name: string
  contact_phone: string
  purchase_message_template: string
  help_message_template: string
  delivery_area: string
  currency: string
}
export type AccountProfile = {
  id: string
  username: string
  display_name: string
  role: 'admin' | 'customer'
  is_active: boolean
  email: string
  created_at: string
}
