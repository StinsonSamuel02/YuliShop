import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Benefits } from './components/sections/Benefits'
import { Categories } from './components/sections/Categories'
import { Hero } from './components/sections/Hero'
import { Newsletter } from './components/sections/Newsletter'
import { ProductCatalog } from './components/sections/ProductCatalog'
import { Promo } from './components/sections/Promo'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { CartDrawer } from './components/ui/CartDrawer'
import { SplashScreen } from './components/ui/SplashScreen'
import type { CartItem, Product } from './types/product'

const money=(value:number)=>new Intl.NumberFormat('es-CU',{style:'currency',currency:'CUP',maximumFractionDigits:0}).format(value)
export default function App(){
 const [category,setCategory]=useState('Todos'); const [query,setQuery]=useState(''); const [cart,setCart]=useState<CartItem[]>([]); const [cartOpen,setCartOpen]=useState(false)
 const count=useMemo(()=>cart.reduce((sum,item)=>sum+item.quantity,0),[cart]); const total=useMemo(()=>cart.reduce((sum,item)=>sum+item.price*item.quantity,0),[cart])
 const add=(product:Product)=>setCart(current=>current.some(item=>item.id===product.id)?current.map(item=>item.id===product.id?{...item,quantity:item.quantity+1}:item):[...current,{...product,quantity:1}])
 const change=(id:number,delta:number)=>setCart(current=>current.map(item=>item.id===id?{...item,quantity:item.quantity+delta}:item).filter(item=>item.quantity>0))
 return <><SplashScreen/><motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.55,delay:.2}}><Header count={count} total={money(total)} onCart={()=>setCartOpen(true)} onSearch={setQuery}/><main><Hero/><Benefits/><Categories active={category} onChange={setCategory}/><ProductCatalog category={category} query={query} onAdd={add}/><Promo/><Newsletter/></main><Footer/></motion.div><CartDrawer open={cartOpen} items={cart} onClose={()=>setCartOpen(false)} onChange={change} onRemove={id=>setCart(current=>current.filter(item=>item.id!==id))}/></>
}



