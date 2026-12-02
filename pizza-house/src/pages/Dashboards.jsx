import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {motion} from 'framer-motion'
import {User,Receipt,LayoutDashboard,Package,ClipboardList,Plus,Pencil,Trash2,Check,DollarSign,ShoppingBag,Users,ArrowLeft} from 'lucide-react'
import {STEPS,CATS,money} from '../data'
import {Btn,Field,Modal,Img} from '../ui'
import {useApp,API} from '../context'

const Tabs=({tabs,tab,setTab,id})=><div className="flex gap-2 overflow-x-auto">{tabs.map(([k,l,I])=><button key={k} onClick={()=>setTab(k)} className={`relative flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 font-medium ${tab===k?'text-white':'bg-white'}`}>{tab===k&&<motion.span layoutId={id} className="absolute inset-0 rounded-full bg-tomato"/>}<span className="relative flex items-center gap-2"><I size={16}/>{l}</span></button>)}</div>
const Timeline=({status})=><ol className="flex items-start">{STEPS.map((s,i)=><li key={s} className="flex flex-1 flex-col items-center text-center text-xs"><div className="flex w-full items-center"><span className={`h-0.5 flex-1 ${i===0?'opacity-0':i<=status?'bg-tomato':'bg-char/15'}`}/><motion.span initial={{scale:0}} animate={{scale:1}} transition={{delay:i*.1}} className={`grid h-8 w-8 place-items-center rounded-full ${i<=status?'bg-tomato text-white':'bg-char/10'}`}>{i<=status&&<Check size={16}/>}</motion.span><span className={`h-0.5 flex-1 ${i===STEPS.length-1?'opacity-0':i<status?'bg-tomato':'bg-char/15'}`}/></div><span className="mt-2">{s}</span></li>)}</ol>

export function Dashboard(){
  const {toast,orders,user,saveUser}=useApp()
  const [tab,setTab]=useState('orders')
  const [sel,setSel]=useState(orders[0]||null)
  const [p,setP]=useState({name:user?.name||'Sample Customer',email:user?.email||'customer@example.com',phone:user?.phone||'+92 300 000 0000',address:user?.address||'12 Clifton Road, Sukkur'})

  useEffect(()=>{if(orders.length&&!sel)setSel(orders[0])},[orders,sel])
  useEffect(()=>{if(user)setP({name:user.name,email:user.email,phone:user.phone||'+92 300 000 0000',address:user.address||'12 Clifton Road, Sukkur'})},[user])

  const updateProfile=async e=>{
    e.preventDefault()
    if(!user?.id){toast('Sign in to save profile changes to database','info');return}
    try{
      const res=await fetch(`${API}/users/${user.id}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)})
      if(res.ok){saveUser(await res.json());toast('Profile updated in PostgreSQL')}
    }catch{toast('Failed to update profile','info')}
  }

  return <div className="mx-auto max-w-5xl px-5 py-14"><h1 className="text-5xl font-black">My account</h1><div className="mt-8"><Tabs id="dt" tab={tab} setTab={setTab} tabs={[['orders','Order history',Receipt],['profile','Profile',User]]}/></div>
  {tab==='profile'?<form className="card mt-8 grid gap-4 p-7 sm:grid-cols-2" onSubmit={updateProfile}>{Object.keys(p).map(k=><Field key={k} label={k[0].toUpperCase()+k.slice(1)} value={p[k]} onChange={e=>setP({...p,[k]:e.target.value})}/>)}<Btn type="submit" className="sm:col-span-2 sm:w-fit">Save changes</Btn></form>
  :<div className="mt-8 space-y-6">{sel&&<div className="card p-7"><h2 className="mb-6 text-xl font-bold">Order {sel.id}</h2><Timeline status={sel.status}/></div>}
  <div className="card divide-y divide-char/10">{orders.map(o=><button key={o.id} onClick={()=>setSel(o)} className={`flex w-full items-center justify-between p-5 text-left ${sel?.id===o.id?'bg-ember/10':''}`}><div><p className="font-bold">{o.id} <span className="font-normal text-char/60">· {o.date}</span></p><p className="text-sm text-char/70">{o.items}</p></div><div className="text-right"><p className="font-bold">{money(o.total)}</p><p className="text-sm text-tomato">{STEPS[o.status]}</p></div></button>)}</div></div>}</div>
}

export function Admin(){
  const {toast,pizzas,setPizzas,orders,setOrders}=useApp()
  const [tab,setTab]=useState('overview')
  const [edit,setEdit]=useState(null)
  const [err,setErr]=useState({})

  const rev=[42,55,38,70,64,91,78],days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

  const save=async e=>{
    e.preventDefault()
    const x={}
    if(!edit.name.trim())x.name='Name is required.'
    if(!(+edit.price>0))x.price='Enter a price above 0.'
    setErr(x);if(Object.keys(x).length)return

    try{
      const url=edit.id?`${API}/pizzas/${edit.id}`:`${API}/pizzas`
      const method=edit.id?'PUT':'POST'
      const res=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify({...edit,price:+edit.price})})
      const saved=await res.json()
      setPizzas(ps=>edit.id?ps.map(p=>p.id===edit.id?saved:p):[...ps,saved])
      toast(edit.id?'Product updated in database':'Product added to database')
      setEdit(null)
    }catch{toast('Error saving product','info')}
  }

  const delPizza=async id=>{
    try{
      await fetch(`${API}/pizzas/${id}`,{method:'DELETE'})
      setPizzas(ps=>ps.filter(x=>x.id!==id))
      toast('Product deleted from database','info')
    }catch{toast('Error deleting product','info')}
  }

  const changeStatus=async(code,status)=>{
    try{
      await fetch(`${API}/orders/${code}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})})
      setOrders(os=>os.map(x=>x.id===code?{...x,status}:x))
      toast(`${code} marked ${STEPS[status]}`)
    }catch{toast('Error updating status','info')}
  }

  const totalRev=orders.reduce((s,o)=>s+Number(o.total),0)
  const nav=[['overview','Overview',LayoutDashboard],['products','Products',Package],['orders','Orders',ClipboardList]]
  const cards=[['Total Revenue',money(totalRev),DollarSign],['Total Orders',orders.length,ShoppingBag],['Customers',312,Users],['Products',pizzas.length,Package]]

  return <div className="min-h-screen md:flex"><aside className="bg-char p-5 text-white md:w-60 md:min-h-screen"><p className="font-display text-2xl font-black">Pizza House</p><p className="mb-6 text-xs text-white/50">Live PostgreSQL Admin</p>
  <nav className="flex gap-2 overflow-x-auto md:flex-col">{nav.map(([k,l,I])=><button key={k} onClick={()=>setTab(k)} className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 ${tab===k?'bg-tomato':'hover:bg-white/10'}`}><I size={18}/>{l}</button>)}</nav><Link to="/" className="mt-6 hidden items-center gap-2 text-sm text-white/60 hover:text-white md:flex"><ArrowLeft size={14}/>Back to site</Link></aside>
  <main className="flex-1 p-5 md:p-10"><h1 className="mb-8 text-4xl font-bold capitalize">{tab}</h1>
  {tab==='overview'&&<><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([l,v,I],i)=><motion.div key={l} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*.08}} className="card flex items-center gap-4 p-5"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-ember/15 text-ember"><I/></span><div><p className="text-sm text-char/60">{l}</p><p className="text-2xl font-bold">{v}</p></div></motion.div>)}</div>
  <div className="card mt-6 p-7"><h2 className="font-bold">Weekly revenue (sample, $ hundreds)</h2><div className="mt-6 flex h-56 items-end gap-3">{rev.map((v,i)=><div key={i} className="flex flex-1 flex-col items-center gap-2"><motion.div initial={{height:0}} animate={{height:`${v}%`}} transition={{delay:.2+i*.07,duration:.6}} className="w-full rounded-t-xl bg-tomato"/><span className="text-xs text-char/60">{days[i]}</span></div>)}</div></div></>}
  {tab==='products'&&<><Btn onClick={()=>{setErr({});setEdit({name:'',cat:'Classic',price:'',desc:'',img:'/images/margherita-pizza.jpg'})}}><Plus size={16}/>Add product</Btn><div className="card mt-6 overflow-x-auto"><table className="w-full min-w-[560px] text-left"><thead className="border-b border-char/10 text-sm text-char/60"><tr><th className="p-4">Product</th><th>Category</th><th>Price</th><th className="pr-4 text-right">Actions</th></tr></thead><tbody>{pizzas.map(p=><tr key={p.id} className="border-b border-char/5"><td className="flex items-center gap-3 p-4"><Img src={p.img} alt={`${p.name} thumbnail`} className="h-10 w-10 shrink-0 rounded-lg"/>{p.name}</td><td>{p.cat}</td><td>{money(p.price)}</td><td className="pr-4 text-right"><button aria-label={`Edit ${p.name}`} className="p-2" onClick={()=>{setErr({});setEdit(p)}}><Pencil size={16}/></button><button aria-label={`Delete ${p.name}`} className="p-2 text-tomato" onClick={()=>delPizza(p.id)}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div></>}
  {tab==='orders'&&<div className="card overflow-x-auto"><table className="w-full min-w-[640px] text-left"><thead className="border-b border-char/10 text-sm text-char/60"><tr><th className="p-4">Order</th><th>Customer</th><th>Items</th><th>Total</th><th className="pr-4">Status</th></tr></thead><tbody>{orders.map(o=><tr key={o.id} className="border-b border-char/5"><td className="p-4 font-medium">{o.id}</td><td>{o.customer}</td><td className="text-sm">{o.items}</td><td>{money(o.total)}</td><td className="pr-4"><select aria-label="Order status" value={o.status} onChange={e=>changeStatus(o.id,+e.target.value)} className="rounded-lg border border-char/15 bg-cream px-2 py-1">{STEPS.map((s,i)=><option key={s} value={i}>{s}</option>)}</select></td></tr>)}</tbody></table></div>}</main>
  <Modal open={!!edit} onClose={()=>setEdit(null)}>{edit&&<form noValidate onSubmit={save} className="space-y-4 p-7"><h2 className="text-2xl font-bold">{edit.id?'Edit product':'Add product'}</h2><Field label="Name" value={edit.name} error={err.name} onChange={e=>setEdit({...edit,name:e.target.value})}/>
  <label className="block text-sm font-medium">Category<select className="input mt-1" value={edit.cat} onChange={e=>setEdit({...edit,cat:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</select></label><Field label="Base price ($)" type="number" step="0.5" value={edit.price} error={err.price} onChange={e=>setEdit({...edit,price:e.target.value})}/>
  <Field label="Image URL" value={edit.img} onChange={e=>setEdit({...edit,img:e.target.value})}/>
  <label className="block text-sm font-medium">Description<textarea rows={3} className="input mt-1" value={edit.desc} onChange={e=>setEdit({...edit,desc:e.target.value})}/></label><Btn type="submit" className="w-full">{edit.id?'Save changes':'Add product'}</Btn></form>}</Modal></div>
}