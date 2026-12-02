import {createContext,useContext,useState,useCallback,useEffect} from 'react'
import {SIZES,PIZZAS,ORDERS} from './data'

export const API = (import.meta.env.PROD ? "/api" : (import.meta.env.PROD ? "/api" : "http://localhost:5000/api"))
const Ctx=createContext()
export const useApp=()=>useContext(Ctx)

export function AppProvider({children}){
  const [cart,setCart]=useState([])
  const [drawer,setDrawer]=useState(false)
  const [toasts,setToasts]=useState([])
  const [pizzas,setPizzas]=useState(PIZZAS)
  const [orders,setOrders]=useState(ORDERS)
  const [user,setUser]=useState(()=>{try{return (()=>{const u=JSON.parse(localStorage.getItem('ph_user'));return u&&typeof u==='object'&&u.name?u:null})()}catch{return null}})

  const saveUser=u=>{setUser(u);if(u)localStorage.setItem('ph_user',JSON.stringify(u));else localStorage.removeItem('ph_user')}

  const refreshData=useCallback(async()=>{
    try{
      const [pRes,oRes]=await Promise.all([fetch(`${API}/pizzas`),fetch(`${API}/orders`)])
      if(pRes.ok)setPizzas(await pRes.json())
      if(oRes.ok)setOrders(await oRes.json())
    }catch(e){console.warn('Backend offline, using local fallback')}
  },[])

  useEffect(()=>{refreshData()},[refreshData])

  const toast=useCallback((msg,type='ok')=>{const id=Math.random();setToasts(t=>[...t,{id,msg,type}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3200)},[])
  const add=(p,size='M',qty=1)=>{setCart(c=>{const i=c.find(x=>x.id===p.id&&x.size===size);return i?c.map(x=>x===i?{...x,qty:x.qty+qty}:x):[...c,{id:p.id,name:p.name,img:p.img,base:p.price,size,qty}]});toast(`${p.name} (${size}) added to cart`)}
  const setQty=(id,size,q)=>setCart(c=>c.map(x=>x.id===id&&x.size===size?{...x,qty:Math.max(1,q)}:x))
  const remove=(id,size)=>{setCart(c=>c.filter(x=>!(x.id===id&&x.size===size)));toast('Item removed','info')}
  const setSize=(id,old,n)=>setCart(c=>{const it=c.find(x=>x.id===id&&x.size===old),rest=c.filter(x=>x!==it),m=rest.find(x=>x.id===id&&x.size===n);return m?rest.map(x=>x===m?{...x,qty:x.qty+it.qty}:x):c.map(x=>x===it?{...x,size:n}:x)})
  const clearCart=()=>setCart([])
  const linePrice=x=>x.base*SIZES[x.size]
  const subtotal=cart.reduce((s,x)=>s+linePrice(x)*x.qty,0),fee=subtotal===0?0:subtotal>=30?0:3.5
  const count=cart.reduce((s,x)=>s+x.qty,0)

  return <Ctx.Provider value={{cart,add,setQty,remove,setSize,clearCart,linePrice,subtotal,fee,total:subtotal+fee,count,drawer,setDrawer,toasts,toast,pizzas,setPizzas,orders,setOrders,refreshData,user,saveUser}}>{children}</Ctx.Provider>
}
