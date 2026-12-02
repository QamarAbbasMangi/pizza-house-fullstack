import {useState,useMemo} from 'react'
import {motion,AnimatePresence} from 'framer-motion'
import {Search,Plus,Minus,Star} from 'lucide-react'
import {CATS,SIZES,SIZE_LABEL,money} from '../data'
import {Img,Modal,Btn} from '../ui'
import {useApp} from '../context'

export default function Menu(){
  const {add,pizzas}=useApp()
  const [q,setQ]=useState('')
  const [cat,setCat]=useState('All')
  const [sel,setSel]=useState(null)
  const [size,setSize]=useState('M')
  const [qty,setQty]=useState(1)

  const list=useMemo(()=>pizzas.filter(p=>(cat==='All'||p.cat===cat)&&(p.name+p.desc).toLowerCase().includes(q.toLowerCase())),[pizzas,q,cat])
  const open=p=>{setSel(p);setSize('M');setQty(1)}

  return <div className="mx-auto max-w-7xl px-5 py-14">
    <h1 className="text-5xl font-black md:text-6xl">Our menu</h1><p className="mt-3 text-char/70">Choose a pizza, pick a size, and add it to your cart.</p>
    <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div className="relative md:w-96"><Search className="absolute left-4 top-3.5 text-char/40" size={18}/><input aria-label="Search pizzas" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search pizzas" className="input !pl-11"/></div>
    <div className="flex flex-wrap gap-2">{['All',...CATS].map(c=><button key={c} onClick={()=>setCat(c)} className={`relative rounded-full px-5 py-2 font-medium ${cat===c?'text-white':'bg-white hover:bg-white/60'}`}>{cat===c&&<motion.span layoutId="chip" className="absolute inset-0 rounded-full bg-tomato"/>}<span className="relative">{c}</span></button>)}</div></div>
    <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"><AnimatePresence mode="popLayout">{list.map((p,i)=><motion.article layout key={p.id} initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.9}} transition={{delay:i*.04}} whileHover={{y:-6}} className="card group cursor-pointer overflow-hidden" onClick={()=>open(p)}>
    <div className="aspect-[4/3] overflow-hidden bg-char/5"><Img src={p.img} alt={`${p.name} pizza — ${p.desc}`} className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"/></div><div className="p-5"><div className="flex items-start justify-between"><h3 className="text-lg font-bold">{p.name}</h3><span className="flex items-center gap-1 text-sm"><Star size={14} className="text-ember" fill="currentColor"/>{p.rating}</span></div><p className="mt-1 line-clamp-2 text-sm text-char/70">{p.desc}</p>
    <div className="mt-4 flex items-center justify-between"><span className="font-bold text-tomato">{money(p.price)}</span><Btn onClick={e=>{e.stopPropagation();add(p,'M')}} className="!px-4 !py-2 text-sm"><Plus size={16}/>Add</Btn></div></div></motion.article>)}</AnimatePresence></motion.div>
    {list.length===0&&<p className="mt-16 text-center text-char/60">No pizzas match “{q}”. Try another search or category.</p>}
    <Modal open={!!sel} onClose={()=>setSel(null)} wide>{sel&&<div className="grid md:grid-cols-2"><Img src={sel.img} alt={`${sel.name} pizza — ${sel.desc}`} priority className="h-64 w-full md:h-full md:min-h-[340px]"/><div className="p-7"><span className="text-sm font-medium text-ember">{sel.cat}</span><h2 className="text-3xl font-bold">{sel.name}</h2><p className="mt-2 text-char/70">{sel.desc}</p>
    <p className="mt-6 mb-2 text-sm font-medium">Size</p><div className="grid grid-cols-3 gap-2">{Object.keys(SIZES).map(s=><button key={s} onClick={()=>setSize(s)} className={`rounded-xl border p-3 text-sm ${size===s?'border-tomato bg-tomato text-white':'border-char/15 bg-white'}`}><b>{s}</b><br/>{money(sel.price*SIZES[s])}</button>)}</div><p className="mt-1 text-xs text-char/60">{SIZE_LABEL[size]}</p>
    <div className="mt-5 flex items-center gap-4"><div className="flex items-center gap-3 rounded-full bg-white p-1"><button aria-label="Decrease" onClick={()=>setQty(Math.max(1,qty-1))} className="p-2"><Minus size={16}/></button><span className="w-5 text-center">{qty}</span><button aria-label="Increase" onClick={()=>setQty(qty+1)} className="p-2"><Plus size={16}/></button></div>
    <Btn className="flex-1" onClick={()=>{add(sel,size,qty);setSel(null)}}>Add · {money(sel.price*SIZES[size]*qty)}</Btn></div></div></div>}</Modal>
  </div>
}