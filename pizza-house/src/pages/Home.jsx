import {useState} from 'react'
import {motion} from 'framer-motion'
import {Flame,Leaf,Bike,Clock,Star,MapPin,Phone,Copy,Plus} from 'lucide-react'
import {IMG,OFFERS,REVIEWS,money} from '../data'
import {Img,Reveal,Btn,MLink,Section} from '../ui'
import {useApp} from '../context'

const words='Happiness is a Slice Away.'.split(' ')
const why=[[Flame,'Wood-fired','Baked at 450°C for a blistered, airy crust.'],[Leaf,'Fresh ingredients','Dough proofed for 48 hours; toppings prepped daily.'],[Bike,'Fast delivery','Hot to your door, usually in 30 minutes.'],[Clock,'Open late','Serving every day until 11 pm.']]

export default function Home(){
  const {add,toast,pizzas}=useApp()
  const [idx,setIdx]=useState(null)
  const popular=[1,3,5,8].map(id=>pizzas.find(x=>x.id===id)).filter(Boolean)
  return <>
    <section className="relative grid min-h-[88vh] place-items-center overflow-hidden text-white">
      <motion.div initial={{scale:1.15}} animate={{scale:1}} transition={{duration:2.2,ease:'easeOut'}} className="absolute inset-0">
        <Img src={IMG.hero} alt="Wood-fired artisan pizza topped with melted mozzarella, cherry tomatoes and fresh rosemary" priority className="h-full w-full"/>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-char/90 via-char/55 to-char/20"/>
      <div className="relative mx-auto w-full max-w-7xl px-5">
        <h1 className="max-w-3xl text-5xl font-black leading-[1.05] md:text-8xl">
          {words.map((w,i)=><motion.span key={i} className="mr-4 inline-block" initial={{opacity:0,y:50}} animate={{opacity:1,y:0}} transition={{delay:1.5+i*.12,duration:.7}}>{w}</motion.span>)}
        </h1>
        <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:2.3}} className="mt-6 max-w-lg text-lg text-white/85">Hand-stretched dough, slow-simmered sauce and a very hot oven. Order for delivery or collect.</motion.p>
        <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:2.5}} className="mt-9 flex flex-wrap gap-4">
          <Btn as={MLink} to="/menu">Order now</Btn>
          <Btn as={MLink} to="/menu" variant="ghost" className="!text-char">Explore menu</Btn>
        </motion.div>
      </div>
    </section>

    <Section title="Popular pizzas" sub="The four our regulars order again and again.">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {popular.map((p,i)=><Reveal key={p.id} delay={i*.1}>
          <motion.div whileHover={{y:-8}} className="card group overflow-hidden">
            <div className="aspect-[4/3] overflow-hidden bg-char/5">
              <Img src={p.img} alt={`${p.name} pizza — ${p.desc}`} className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"/>
            </div>
            <div className="p-5">
              <h3 className="text-xl font-bold">{p.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-char/70">{p.desc}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-bold text-tomato">from {money(p.price)}</span>
                <Btn onClick={()=>add(p,'M')} className="!px-4 !py-2 text-sm"><Plus size={16}/>Add</Btn>
              </div>
            </div>
          </motion.div>
        </Reveal>)}
      </div>
    </Section>

    <section className="bg-tomato py-20 text-white">
      <div className="mx-auto max-w-7xl px-5">
        <Reveal><h2 className="mb-10 text-4xl font-bold md:text-5xl">Special offers</h2></Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {OFFERS.map((o,i)=><Reveal key={o.code} delay={i*.1}>
            <div className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white/10 ring-1 ring-white/20">
              <div className="relative aspect-[16/10] overflow-hidden bg-black/15">
                <Img src={o.img} alt={o.alt} className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"/>
                <span className="absolute left-4 top-4 rounded-full bg-ember px-3 py-1 text-sm font-bold text-char shadow-sm">{o.tag}</span>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <h3 className="text-2xl font-bold">{o.title}</h3>
                <p className="mt-2 flex-1 text-white/85">{o.desc}</p>
                <Btn variant="ghost" className="mt-6 w-fit !text-char" onClick={()=>{navigator.clipboard?.writeText(o.code);toast(`Code ${o.code} copied`)}}><Copy size={16}/>{o.code}</Btn>
              </div>
            </div>
          </Reveal>)}
        </div>
      </div>
    </section>

    <Section title="Why choose us">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {why.map(([I,t,d],i)=><Reveal key={t} delay={i*.1}>
          <div className="card h-full p-7">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-ember/15 text-ember"><I/></div>
            <h3 className="text-xl font-bold">{t}</h3>
            <p className="mt-2 text-char/70">{d}</p>
          </div>
        </Reveal>)}
      </div>
    </Section>

    <Section title="What guests say">
      <div className="grid gap-6 md:grid-cols-3">
        {REVIEWS.map((r,i)=><Reveal key={r.name} delay={i*.1}>
          <figure className="card flex h-full flex-col justify-between p-7">
            <div>
              <div className="mb-3 flex text-ember">{[...Array(5)].map((_,k)=><Star key={k} size={16} fill="currentColor"/>)}</div>
              <blockquote className="text-lg">{r.quote}</blockquote>
            </div>
            <figcaption className="mt-6 flex items-center gap-3">
              <Img src={r.avatar} alt={`${r.name} customer profile photo`} className="h-11 w-11 shrink-0 rounded-full ring-2 ring-ember/25"/>
              <span className="font-medium text-char/80">{r.name}</span>
            </figcaption>
          </figure>
        </Reveal>)}
      </div>
    </Section>

    <section className="mx-auto max-w-7xl px-5 pb-20">
      <Reveal>
        <div className="grid gap-8 rounded-3xl bg-char p-10 text-white md:grid-cols-3">
          <div><MapPin className="text-ember"/><h3 className="mt-3 text-xl font-bold">Find us</h3><p className="mt-1 text-white/70">12 Clifton Road, Sukkur, Sindh</p></div>
          <div><Clock className="text-ember"/><h3 className="mt-3 text-xl font-bold">Hours</h3><p className="mt-1 text-white/70">Every day, 11:00 – 23:00</p></div>
          <div><Phone className="text-ember"/><h3 className="mt-3 text-xl font-bold">Call</h3><p className="mt-1 text-white/70">+92 300 000 0000</p></div>
        </div>
      </Reveal>
    </section>
  </>
}