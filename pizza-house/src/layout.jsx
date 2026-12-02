import {useState} from 'react'
import {NavLink,Link,useNavigate} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {ShoppingBag,Menu as MenuIcon,X,Minus,Plus,Trash2,User,LogOut,CheckCircle2,Info,Pizza} from 'lucide-react'
import {useApp} from './context'
import {Img,MLink} from './ui'
import {SIZE_LABEL,money} from './data'

const links=[['/','Home'],['/menu','Menu'],['/about','About'],['/contact','Contact']]

export function Navbar(){
  const {count,setDrawer,user,saveUser,toast}=useApp()
  const [open,setOpen]=useState(false)
  const nav=useNavigate()
  const cls=({isActive})=>`relative py-1 font-medium transition-colors hover:text-tomato ${isActive?'text-tomato':''}`
  const logout=()=>{saveUser(null);toast('Signed out','info');nav('/')}

  return <motion.header initial={{y:-80}} animate={{y:0}} transition={{duration:.7,ease:'easeOut'}} className="sticky top-0 z-40 border-b border-char/5 bg-cream/85 backdrop-blur-lg">
  <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
  <Link to="/" className="flex items-center gap-2 font-display text-2xl font-black text-tomato"><Pizza/>Pizza House</Link>
  <nav className="hidden gap-8 md:flex" aria-label="Main">{links.map(([to,l])=><NavLink key={to} to={to} end={to==='/'} className={cls}>{({isActive})=><>{l}</>}</NavLink>)}</nav>
  <div className="flex items-center gap-2">
  {user ? (
    <div className="hidden items-center gap-1 sm:flex">
      <MLink whileHover={{scale:1.05}} to="/dashboard" className="flex items-center gap-1.5 rounded-full px-4 py-2 font-medium hover:bg-white"><User size={18}/>{(user?.name||'Account').split(' ')[0]}</MLink>
      <button aria-label="Sign out" onClick={logout} className="rounded-full p-2 text-char/70 hover:bg-white hover:text-tomato"><LogOut size={18}/></button>
    </div>
  ) : (
    <MLink whileHover={{scale:1.05}} to="/login" className="hidden items-center gap-1 rounded-full px-4 py-2 font-medium hover:bg-white sm:flex"><User size={18}/>Sign in</MLink>
  )}
  <motion.button whileTap={{scale:.92}} aria-label="Open cart" onClick={()=>setDrawer(true)} className="relative rounded-full bg-char p-3 text-white"><ShoppingBag size={18}/>
  <AnimatePresence>{count>0&&<motion.span key={count} initial={{scale:0}} animate={{scale:1}} exit={{scale:0}} className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-tomato px-1 text-xs">{count}</motion.span>}</AnimatePresence></motion.button>
  <button aria-label="Toggle menu" className="rounded-full p-2 md:hidden" onClick={()=>setOpen(!open)}>{open?<X/>:<MenuIcon/>}</button></div></div>
  <AnimatePresence>{open&&<motion.nav initial={{height:0}} animate={{height:'auto'}} exit={{height:0}} className="overflow-hidden bg-cream md:hidden"><div className="flex flex-col gap-4 px-5 pb-6">{[...links,...(user?[['/dashboard','My Account']]:[['/login','Sign in']])].map(([to,l])=><Link key={to} to={to} onClick={()=>setOpen(false)} className="text-lg font-medium">{l}</Link>)}{user&&<button onClick={()=>{setOpen(false);logout()}} className="text-left text-lg font-medium text-tomato">Sign out</button>}</div></motion.nav>}</AnimatePresence></motion.header>
}

export function CartDrawer(){const {drawer,setDrawer,cart,setQty,remove,linePrice,subtotal}=useApp()
return <AnimatePresence>{drawer&&<><motion.div className="fixed inset-0 z-50 bg-char/50" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setDrawer(false)}/>
<motion.aside aria-label="Cart" className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:30,stiffness:260}}>
<div className="flex items-center justify-between border-b border-char/10 p-5"><h2 className="text-2xl font-bold">Your cart</h2><button aria-label="Close cart" onClick={()=>setDrawer(false)}><X/></button></div>
<div className="flex-1 space-y-4 overflow-auto p-5">{cart.length===0?<p className="mt-16 text-center text-char/60">Your cart is empty. Add a pizza from the menu.</p>:cart.map(x=><motion.div layout key={x.id+x.size} className="flex gap-3"><Img src={x.img} alt={`${x.name} pizza`} className="h-20 w-20 shrink-0 rounded-2xl"/>
<div className="flex-1"><p className="font-medium">{x.name}</p><p className="text-sm text-char/60">{SIZE_LABEL[x.size]}</p><div className="mt-2 flex items-center gap-2"><button aria-label="Decrease" onClick={()=>setQty(x.id,x.size,x.qty-1)} className="rounded-full bg-white p-1"><Minus size={14}/></button><span>{x.qty}</span><button aria-label="Increase" onClick={()=>setQty(x.id,x.size,x.qty+1)} className="rounded-full bg-white p-1"><Plus size={14}/></button></div></div>
<div className="text-right"><p className="font-bold">{money(linePrice(x)*x.qty)}</p><button aria-label="Remove" onClick={()=>remove(x.id,x.size)} className="mt-3 text-tomato"><Trash2 size={16}/></button></div></motion.div>)}</div>
<div className="border-t border-char/10 p-5"><div className="mb-4 flex justify-between text-lg font-bold"><span>Subtotal</span><span>{money(subtotal)}</span></div><MLink to="/cart" onClick={()=>setDrawer(false)} whileTap={{scale:.97}} className="btn-primary w-full">View cart</MLink></div></motion.aside></>}</AnimatePresence>}

export function Toasts(){const {toasts}=useApp()
return <div className="pointer-events-none fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 flex-col gap-2" aria-live="polite"><AnimatePresence>{toasts.map(t=><motion.div key={t.id} layout initial={{opacity:0,y:30,scale:.9}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:10}} className="flex items-center gap-2 rounded-full bg-char px-5 py-3 text-sm text-white shadow-xl">{t.type==='ok'?<CheckCircle2 size={16} className="text-ember"/>:<Info size={16} className="text-ember"/>}{t.msg}</motion.div>)}</AnimatePresence></div>}

export function Loader(){return <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-tomato text-white" exit={{y:'-100%'}} transition={{duration:.8,ease:[.76,0,.24,1]}}><div className="text-center"><motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:2,ease:'linear'}} className="mx-auto w-fit"><Pizza size={56}/></motion.div><motion.p initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="mt-4 font-display text-3xl font-bold">Pizza House</motion.p></div></motion.div>}

export function Footer(){return <footer className="bg-char text-white/80"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-4">
<div><p className="font-display text-2xl font-black text-white">Pizza House</p><p className="mt-3 text-sm">Wood-fired pizza made with slow-proofed dough and honest ingredients.</p></div>
{[['Explore',[['/menu','Menu'],['/about','About'],['/contact','Contact']]],['Account',[['/login','Sign in'],['/dashboard','Customer dashboard'],['/admin','Admin dashboard']]]].map(([h,ls])=><div key={h}><p className="mb-3 font-bold text-white">{h}</p><ul className="space-y-2 text-sm">{ls.map(([to,l])=><li key={to}><Link className="hover:text-ember" to={to}>{l}</Link></li>)}</ul></div>)}
<div className="text-sm"><p className="mb-3 font-bold text-white">Visit</p><p>12 Clifton Road, Sukkur</p><p>+92 300 000 0000</p><p>Daily 11:00 – 23:00</p></div></div>
<p className="border-t border-white/10 py-5 text-center text-xs">© 2026 Pizza House. Full-stack local edition.</p></footer>}
