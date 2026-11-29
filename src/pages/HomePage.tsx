import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Benefits } from '../components/sections/Benefits'
import { Categories } from '../components/sections/Categories'
import { Hero } from '../components/sections/Hero'
import { Newsletter } from '../components/sections/Newsletter'
import { ProductCatalog } from '../components/sections/ProductCatalog'
import { Promo } from '../components/sections/Promo'
import { PromotionTicker } from '../components/sections/PromotionTicker'
import { Footer } from '../components/layout/Footer'
import { Header } from '../components/layout/Header'
import { CartDrawer } from '../components/ui/CartDrawer'
import { CheckoutDialog } from '../components/ui/CheckoutDialog'
import { ProductDialog } from '../components/ui/ProductDialog'
import { Snackbar } from '../components/ui/Snackbar'
import { SplashScreen } from '../components/ui/SplashScreen'
import { WhatsAppFab } from '../components/ui/WhatsAppFab'
import { supabase } from '../lib/supabase'
import { buildHelpMessage, buildPurchaseMessage, createWhatsAppUrl } from '../lib/whatsapp'
import type { CartItem, Category, CheckoutDetails, CouponQuote, Product, ProductRow, Promotion, StoreSettings } from '../types/product'

const money=(value:number)=>new Intl.NumberFormat('es-CU',{style:'currency',currency:'CUP',maximumFractionDigits:0}).format(value)
const emptySettings:StoreSettings={id:1,store_name:'TiendaOnlineHLG',contact_phone:'',purchase_message_template:'',help_message_template:'',delivery_area:'Holguin',currency:'CUP'}
export function HomePage(){
 const [category,setCategory]=useState('all'); const [query,setQuery]=useState(''); const [cart,setCart]=useState<CartItem[]>([]); const [cartOpen,setCartOpen]=useState(false); const [checkoutOpen,setCheckoutOpen]=useState(false); const [sharedProductId]=useState(()=>new URLSearchParams(window.location.search).get('producto')); const [selectedProduct,setSelectedProduct]=useState<Product|null>(null); const [snackbar,setSnackbar]=useState('')
 const [favorites,setFavorites]=useState<string[]>(()=>{try{const saved=JSON.parse(window.localStorage.getItem('tiendaonlinehlg:favorites')||'[]');return Array.isArray(saved)?saved.filter((id):id is string=>typeof id==='string'):[]}catch{return[]}})
 const [categories,setCategories]=useState<Category[]>([]); const [products,setProducts]=useState<Product[]>([]); const [promotions,setPromotions]=useState<Promotion[]>([]); const [settings,setSettings]=useState<StoreSettings>(emptySettings); const [loading,setLoading]=useState(true)
 const loadData=useCallback(async()=>{setLoading(true);const [categoryResult,productResult,promotionResult,settingsResult]=await Promise.all([supabase.from('categories').select('*').eq('is_active',true).order('sort_order'),supabase.from('products').select('*,categories(name,slug)').eq('status','active').order('is_featured',{ascending:false}).order('created_at',{ascending:false}),supabase.from('promotions').select('*').eq('is_active',true).order('sort_order'),supabase.from('store_settings').select('*').eq('id',1).maybeSingle()]);if(!categoryResult.error)setCategories(categoryResult.data??[]);if(!productResult.error)setProducts((productResult.data??[]).map((row:ProductRow)=>({id:row.id,name:row.name,slug:row.slug,sku:row.sku,categoryId:row.category_id,category:row.categories?.name??'Sin categoria',description:row.description,price:Number(row.unit_price),oldPrice:row.compare_at_price===null?null:Number(row.compare_at_price),currency:row.currency,inventoryQuantity:row.inventory_quantity,status:row.status,image:row.image_url,images:row.image_gallery,badge:row.compare_at_price?`${Math.round((1-Number(row.unit_price)/Number(row.compare_at_price))*100)}%`:null,isFeatured:row.is_featured})));if(!promotionResult.error)setPromotions(promotionResult.data??[]);if(!settingsResult.error&&settingsResult.data)setSettings(settingsResult.data);setLoading(false)},[])
 useEffect(()=>{void loadData()},[loadData])
 useEffect(()=>{if(!sharedProductId)return;const shared=products.find(item=>item.id===sharedProductId);if(shared)setSelectedProduct(shared)},[products,sharedProductId])
 const count=useMemo(()=>cart.reduce((sum,item)=>sum+item.quantity,0),[cart]); const total=useMemo(()=>cart.reduce((sum,item)=>sum+item.price*item.quantity,0),[cart]); const cartQuantities=useMemo(()=>Object.fromEntries(cart.map(item=>[item.id,item.quantity])) as Record<string,number>,[cart])
 const add=(product:Product,quantity=1)=>{const inCart=cartQuantities[product.id]??0;const available=Math.max(0,product.inventoryQuantity-inCart);if(available===0){setSnackbar('No quedan unidades disponibles para agregar');return}const safeQuantity=Math.min(Math.max(1,Math.floor(quantity)),available);setCart(current=>current.some(item=>item.id===product.id)?current.map(item=>item.id===product.id?{...item,quantity:item.quantity+safeQuantity}:item):[...current,{...product,quantity:safeQuantity}]);setSnackbar(safeQuantity===1?'Producto agregado al carrito':`${safeQuantity} unidades agregadas al carrito`)}
 const change=(id:string,delta:number)=>{const item=cart.find(product=>product.id===id);if(!item)return;if(delta>0&&item.quantity>=item.inventoryQuantity){setSnackbar('Ya alcanzaste el stock disponible');return}setCart(current=>current.map(product=>product.id===id?{...product,quantity:Math.max(0,Math.min(product.inventoryQuantity,product.quantity+delta))}:product).filter(product=>product.quantity>0))}
 const toggleFavorite=(product:Product)=>setFavorites(current=>{const next=current.includes(product.id)?current.filter(id=>id!==product.id):[...current,product.id];try{window.localStorage.setItem('tiendaonlinehlg:favorites',JSON.stringify(next))}catch{};setSnackbar(current.includes(product.id)?'Producto eliminado de favoritos':'Producto agregado a favoritos');return next})
 const shareProduct=async(product:Product)=>{const url=new URL(window.location.href);url.searchParams.set('producto',product.id);try{if(navigator.share)await navigator.share({title:product.name,text:product.description,url:url.toString()});else{await navigator.clipboard.writeText(url.toString());setSnackbar('Enlace del producto copiado')}}catch(error){if(error instanceof DOMException&&error.name==='AbortError')return;setSnackbar('No se pudo compartir el enlace')}}
 const openWhatsApp=(message:string)=>{const url=createWhatsAppUrl(settings.contact_phone,message);if(!url){setSnackbar('El teléfono de contacto aún no está configurado');return false}window.open(url,'_blank','noopener,noreferrer');return true}
 const handleHelp=()=>openWhatsApp(buildHelpMessage(settings))
 const beginCheckout=()=>{if(!cart.length){setSnackbar('Agrega al menos un producto al carrito');return}setCartOpen(false);setCheckoutOpen(true)}
 const closeCheckout=useCallback(()=>setCheckoutOpen(false),[])
 const validateCoupon=useCallback(async(code:string):Promise<CouponQuote|null>=>{const {data,error}=await supabase.rpc('check_discount_coupon',{p_code:code});if(error)throw error;return data?.[0]??null},[])
 const handleCheckout=async(details:CheckoutDetails):Promise<boolean|'invalid_coupon'>=>{
  if(!createWhatsAppUrl(settings.contact_phone,'')){setSnackbar('El tel\u00e9fono de contacto a\u00fan no est\u00e1 configurado');return false}
  const target=window.open('about:blank','_blank')
  if(!target){setSnackbar('Permite las ventanas emergentes para abrir WhatsApp');return false}
  target.opener=null
  let discountAmount=0
  if(details.couponCode){
   try{
    const {data,error}=await supabase.rpc('redeem_discount_coupon',{p_code:details.couponCode})
    const coupon=data?.[0]
    if(error||!coupon){target.close();setSnackbar(error?'No se pudo validar el cup\u00f3n. Int\u00e9ntalo de nuevo.':'El cup\u00f3n venci\u00f3 o agot\u00f3 sus usos. Rev\u00edsalo e int\u00e9ntalo de nuevo.');return error?false:'invalid_coupon'}
    discountAmount=Math.min(total,coupon.discount_type==='percentage'?total*Number(coupon.discount_value)/100:Number(coupon.discount_value))
   }catch{target.close();setSnackbar('No se pudo validar el cup\u00f3n. Int\u00e9ntalo de nuevo.');return false}
  }
  const discountedTotal=total-discountAmount
  const url=createWhatsAppUrl(settings.contact_phone,buildPurchaseMessage(settings,cart,discountedTotal,details,discountAmount))
  if(!url){target.close();setSnackbar('El tel\u00e9fono de contacto a\u00fan no est\u00e1 configurado');return false}
  target.location.href=url
  closeCheckout()
  return true
 }
 return <><SplashScreen/><PromotionTicker promotions={promotions} loading={loading}/><motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.55,delay:.2}}><Header count={count} total={money(total)} deliveryArea={settings.delivery_area} onCart={()=>setCartOpen(true)} onSearch={setQuery}/><main><Hero/><Benefits/><Categories categories={categories} active={category} loading={loading} onChange={setCategory}/><ProductCatalog category={category} query={query} products={products} loading={loading} favorites={favorites} cartQuantities={cartQuantities} onAdd={add} onSelect={setSelectedProduct} onToggleFavorite={toggleFavorite}/><Promo promotions={promotions} loading={loading}/><Newsletter/></main><Footer settings={settings}/></motion.div><WhatsAppFab onClick={handleHelp}/><CartDrawer open={cartOpen} items={cart} onClose={()=>setCartOpen(false)} onChange={change} onRemove={id=>setCart(current=>current.filter(item=>item.id!==id))} onCheckout={beginCheckout}/><CheckoutDialog open={checkoutOpen} items={cart} total={total} settings={settings} onClose={closeCheckout} onSubmit={handleCheckout} onValidateCoupon={validateCoupon}/><ProductDialog product={selectedProduct} favorite={selectedProduct?favorites.includes(selectedProduct.id):false} maxQuantity={selectedProduct?Math.max(0,selectedProduct.inventoryQuantity-(cartQuantities[selectedProduct.id]??0)):0} onClose={()=>setSelectedProduct(null)} onAdd={add} onToggleFavorite={toggleFavorite} onShare={shareProduct}/><Snackbar message={snackbar} onClose={()=>setSnackbar('')}/></>
}
