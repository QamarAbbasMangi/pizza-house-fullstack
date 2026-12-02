import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {X} from 'lucide-react'

export const MLink=({whileHover,whileTap,...p})=><Link {...p}/>

export function Img({src,alt,className='',priority=false,...rest}){
  const [bad,setBad]=useState(false)
  useEffect(()=>{setBad(false)},[src])
  if(bad||!src)return <div role="img" aria-label={alt} className={`bg-gradient-to-br from-ember/40 to-tomato/60 ${className}`}/>
  return <img src={src} alt={alt} loading={priority?'eager':'lazy'} decoding={priority?'sync':'async'} fetchPriority={priority?'high':undefined} onError={()=>setBad(true)} className={`object-cover ${className}`} {...rest}/>
}

export const Reveal=({children,delay=0,className=''})=><motion.div className={className} initial={{opacity:0,y:28}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0}} transition={{duration:.7,delay,ease:[.22,1,.36,1]}}>{children}</motion.div>

const BTN_VARIANTS={primary:'btn-primary',ghost:'btn-ghost',dark:'btn-dark'}
export const Btn=({as:C=motion.button,variant='primary',className='',...p})=><C whileHover={{scale:1.03}} whileTap={{scale:.97}} className={`${BTN_VARIANTS[variant]||BTN_VARIANTS.primary} ${className}`} {...p}/>

export const Section=({title,sub,children,className=''})=><section className={`mx-auto max-w-7xl px-5 py-20 ${className}`}><Reveal className="mb-12 max-w-2xl"><h2 className="text-4xl font-bold md:text-5xl">{title}</h2>{sub&&<p className="mt-4 text-lg text-char/70">{sub}</p>}</Reveal>{children}</section>

export function Modal({open,onClose,children,wide}){
  useEffect(()=>{if(!open)return;const h=e=>e.key==='Escape'&&onClose();addEventListener('keydown',h);return()=>removeEventListener('keydown',h)},[open,onClose])
  return <AnimatePresence>{open&&<motion.div className="fixed inset-0 z-[60] grid place-items-center bg-char/60 p-4 backdrop-blur-sm" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={onClose}>
  <motion.div role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()} initial={{y:40,scale:.96,opacity:0}} animate={{y:0,scale:1,opacity:1}} exit={{y:20,opacity:0}} className={`relative max-h-[90vh] w-full overflow-auto rounded-3xl bg-cream ${wide?'max-w-3xl':'max-w-md'}`}>
  <button aria-label="Close" onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 shadow"><X size={18}/></button>{children}</motion.div></motion.div>}</AnimatePresence>
}

export const Field=({label,error,...p})=><label className="block text-sm font-medium">{label}<input className={`input mt-1 ${error?'!border-tomato':''}`} {...p}/>{error&&<span className="mt-1 block text-xs text-tomato">{error}</span>}</label>
