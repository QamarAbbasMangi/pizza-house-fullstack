import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {Minus,Plus,Trash2,ShoppingBag} from 'lucide-react'
import {useApp,API} from '../context'
import {SIZES,SIZE_LABEL,money} from '../data'
import {Img,Btn,MLink,Field} from '../ui'

export default function Cart(){
  const {cart,setQty,remove,setSize,clearCart,linePrice,subtotal,fee,total,toast,user,refreshData}=useApp()
  const [name,setName]=useState(user?.name||'')
  const [phone,setPhone]=useState(user?.phone||'')
  const [address,setAddress]=useState(user?.address||'12 Clifton Road, Sukkur')
  const [loading,setLoading]=useState(false)
  const nav=useNavigate()

  const checkout=async e=>{
    e.preventDefault()
    if(!name.trim()||!phone.trim()){toast('Enter your name and phone number','info');return}
    setLoading(true)
    try{
      const res=await fetch(`${API}/orders`,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({customer:name,email:user?.email||'',phone,address,items:cart,total})
      })
      if(!res.ok)throw new Error('Failed to place order')
      const order=await res.json()
      clearCart()
      await refreshData()
      toast(`Order ${order.id} placed!`)
      nav('/dashboard')
    }catch(err){
      toast(err.message,'info')
    }finally{setLoading(false)}
  }

  if(!cart.length)return <div className="mx-auto max-w-md px-5 py-28 text-center"><motion.div initial={{scale:.6,rotate:-15}} animate={{scale:1,rotate:0}} className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-ember/15 text-ember"><ShoppingBag size={48}/></motion.div><h1 className="mt-6 text-4xl font-bold">Your cart is empty</h1><p className="mt-3 text-char/70">Pick a pizza and it will show up here.</p><Btn as={MLink} to="/menu" className="mt-8">Browse the menu</Btn></div>

  return <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1fr_380px]"><div><h1 className="mb-8 text-5xl font-black">Your cart</h1><div className="space-y-4"><AnimatePresence>{cart.map(x=><motion.div layout key={x.id+x.size} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,x:-40}} className="card flex flex-wrap items-center gap-4 p-4"><Img src={x.img} alt={`${x.name} pizza`} className="h-24 w-24 shrink-0 rounded-2xl"/>
  <div className="min-w-40 flex-1"><h3 className="text-lg font-bold">{x.name}</h3><select aria-label="Size" value={x.size} onChange={e=>setSize(x.id,x.size,e.target.value)} className="mt-2 rounded-lg border border-char/15 bg-cream px-2 py-1 text-sm">{Object.keys(SIZES).map(s=><option key={s} value={s}>{SIZE_LABEL[s]}</option>)}</select></div>
  <div className="flex items-center gap-3 rounded-full bg-cream p-1"><button aria-label="Decrease" onClick={()=>setQty(x.id,x.size,x.qty-1)} className="p-2"><Minus size={16}/></button><span>{x.qty}</span><button aria-label="Increase" onClick={()=>setQty(x.id,x.size,x.qty+1)} className="p-2"><Plus size={16}/></button></div>
  <p className="w-20 text-right font-bold">{money(linePrice(x)*x.qty)}</p><button aria-label="Remove item" onClick={()=>remove(x.id,x.size)} className="p-2 text-tomato"><Trash2 size={18}/></button></motion.div>)}</AnimatePresence></div></div>
  <aside className="card h-fit p-7 lg:sticky lg:top-24"><h2 className="text-2xl font-bold">Summary</h2><dl className="mt-5 space-y-3"><div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div><div className="flex justify-between"><dt>Delivery</dt><dd>{fee?money(fee):'Free'}</dd></div><div className="flex justify-between border-t border-char/10 pt-3 text-xl font-bold"><dt>Total</dt><dd>{money(total)}</dd></div></dl><p className="mt-2 text-xs text-char/60">Free delivery on orders of $30 or more.</p>
  <form onSubmit={checkout} className="mt-5 space-y-3 border-t border-char/10 pt-5">
    <Field label="Full name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/>
    <Field label="Phone" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+92 300 000 0000"/>
    <Field label="Delivery address" value={address} onChange={e=>setAddress(e.target.value)} placeholder="Street & city"/>
    <Btn type="submit" disabled={loading} className="mt-2 w-full">{loading?'Placing order...':'Place order'}</Btn>
  </form></aside></div>
}