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
import { ProductDialog } from '../components/ui/ProductDialog'
import { Snackbar } from '../components/ui/Snackbar'
import { SplashScreen } from '../components/ui/SplashScreen'
import { supabase } from '../lib/supabase'
import type { CartItem, Category, Product, ProductRow, Promotion, StoreSettings } from '../types/product'

const money=(value:number)=>new Intl.NumberFormat('es-CU',{style:'currency',currency:'CUP',maximumFractionDigits:0}).format(value)
const emptySettings:StoreSettings={id:1,store_name:'YULISHOP',contact_phone:'',purchase_message_template:'',help_message_template:'',delivery_area:'Holguin',currency:'CUP'}
export function HomePage(){
 const [category,setCategory]=useState('all'); const [query,setQuery]=useState(''); const [cart,setCart]=useState<CartItem[]>([]); const [cartOpen,setCartOpen]=useState(false); const [sharedProductId]=useState(()=>new URLSearchParams(window.location.search).get('producto')); const [selectedProduct,setSelectedProduct]=useState<Product|null>(null); const [snackbar,setSnackbar]=useState('')
 const [favorites,setFavorites]=useState<string[]>(()=>{try{const saved=JSON.parse(window.localStorage.getItem('yulishop:favorites')||'[]');return Array.isArray(saved)?saved.filter((id):id is string=>typeof id==='string'):[]}catch{return[]}})
 const [categories,setCategories]=useState<Category[]>([]); const [products,setProducts]=useState<Product[]>([]); const [promotions,setPromotions]=useState<Promotion[]>([]); const [settings,setSettings]=useState<StoreSettings>(emptySettings); const [loading,setLoading]=useState(true)
 const loadData=useCallback(async()=>{setLoading(true);const [categoryResult,productResult,promotionResult,settingsResult]=await Promise.all([supabase.from('categories').select('*').eq('is_active',true).order('sort_order'),supabase.from('products').select('*,categories(name,slug)').eq('status','active').order('is_featured',{ascending:false}).order('created_at',{ascending:false}),supabase.from('promotions').select('*').eq('is_active',true).order('sort_order'),supabase.from('store_settings').select('*').eq('id',1).maybeSingle()]);if(!categoryResult.error)setCategories(categoryResult.data??[]);if(!productResult.error)setProducts((productResult.data??[]).map((row:ProductRow)=>({id:row.id,name:row.name,slug:row.slug,sku:row.sku,categoryId:row.category_id,category:row.categories?.name??'Sin categoria',description:row.description,price:Number(row.unit_price),oldPrice:row.compare_at_price===null?null:Number(row.compare_at_price),currency:row.currency,inventoryQuantity:row.inventory_quantity,status:row.status,image:row.image_url,images:row.image_gallery,badge:row.compare_at_price?`${Math.round((1-Number(row.unit_price)/Number(row.compare_at_price))*100)}%`:null,isFeatured:row.is_featured})));if(!promotionResult.error)setPromotions(promotionResult.data??[]);if(!settingsResult.error&&settingsResult.data)setSettings(settingsResult.data);setLoading(false)},[])
 useEffect(()=>{void loadData()},[loadData])
 useEffect(()=>{if(!sharedProductId)return;const shared=products.find(item=>item.id===sharedProductId);if(shared)setSelectedProduct(shared)},[products,sharedProductId])
 const count=useMemo(()=>cart.reduce((sum,item)=>sum+item.quantity,0),[cart]); const total=useMemo(()=>cart.reduce((sum,item)=>sum+item.price*item.quantity,0),[cart])
 const add=(product:Product)=>{setCart(current=>current.some(item=>item.id===product.id)?current.map(item=>item.id===product.id?{...item,quantity:item.quantity+1}:item):[...current,{...product,quantity:1}]);setSnackbar('Producto agregado al carrito')}
 const change=(id:string,delta:number)=>setCart(current=>current.map(item=>item.id===id?{...item,quantity:item.quantity+delta}:item).filter(item=>item.quantity>0))
 const toggleFavorite=(product:Product)=>setFavorites(current=>{const next=current.includes(product.id)?current.filter(id=>id!==product.id):[...current,product.id];try{window.localStorage.setItem('yulishop:favorites',JSON.stringify(next))}catch{};setSnackbar(current.includes(product.id)?'Producto eliminado de favoritos':'Producto agregado a favoritos');return next})
 const shareProduct=async(product:Product)=>{const url=new URL(window.location.href);url.searchParams.set('producto',product.id);try{if(navigator.share)await navigator.share({title:product.name,text:product.description,url:url.toString()});else{await navigator.clipboard.writeText(url.toString());setSnackbar('Enlace del producto copiado')}}catch(error){if(error instanceof DOMException&&error.name==='AbortError')return;setSnackbar('No se pudo compartir el enlace')}}
 return <><SplashScreen/><PromotionTicker promotions={promotions} loading={loading}/><motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.55,delay:.2}}><Header count={count} total={money(total)} deliveryArea={settings.delivery_area} onCart={()=>setCartOpen(true)} onSearch={setQuery}/><main><Hero/><Benefits/><Categories categories={categories} active={category} loading={loading} onChange={setCategory}/><ProductCatalog category={category} query={query} products={products} loading={loading} favorites={favorites} onAdd={add} onSelect={setSelectedProduct} onToggleFavorite={toggleFavorite}/><Promo promotions={promotions} loading={loading}/><Newsletter/></main><Footer settings={settings}/></motion.div><CartDrawer open={cartOpen} items={cart} onClose={()=>setCartOpen(false)} onChange={change} onRemove={id=>setCart(current=>current.filter(item=>item.id!==id))}/><ProductDialog product={selectedProduct} favorite={selectedProduct?favorites.includes(selectedProduct.id):false} onClose={()=>setSelectedProduct(null)} onAdd={product=>{add(product);setSelectedProduct(null)}} onToggleFavorite={toggleFavorite} onShare={shareProduct}/><Snackbar message={snackbar} onClose={()=>setSnackbar('')}/></>
}
