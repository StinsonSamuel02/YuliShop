export type Product = {
  id: number
  name: string
  category: string
  price: number
  oldPrice: number | null
  badge: string | null
  image: string
  description: string
}
export type CartItem = Product & { quantity: number }
