import {useState} from 'react'
import {MapPin,Phone,Clock,Heart,Wheat,Users} from 'lucide-react'
import {Img,Reveal,Btn,Field,Section} from '../ui'
import {IMG} from '../data'
import {useApp} from '../context'

export function About(){
  return <>
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2">
      <Reveal>
        <h1 className="text-5xl font-black md:text-6xl">Born in a small kitchen, grown around big tables.</h1>
        <p className="mt-6 text-lg text-char/75">Pizza House started with one oven and a dough recipe passed between friends. We still stretch every base by hand, proof it for two days and bake it hot enough to blister the crust in ninety seconds.</p>
      </Reveal>
      <Reveal delay={.15}>
        <div className="group overflow-hidden rounded-[2rem] shadow-lg">
          <Img src={IMG.oven} alt="Fresh Neapolitan pizza baking inside Pizza House's wood-fired brick oven" priority className="h-[340px] w-full transition-transform duration-700 ease-out group-hover:scale-105 sm:h-[420px]"/>
        </div>
      </Reveal>
    </section>

    <Section title="What we stand for">
      <div className="grid gap-6 md:grid-cols-3">
        {[[Wheat,'Honest ingredients','Simple toppings, sourced close to home wherever we can.'],[Heart,'Made with care','Every pizza is built to order, never reheated.'],[Users,'Open to everyone','A table for families, students and late-night friends.']].map(([I,t,d],i)=><Reveal key={t} delay={i*.1}>
          <div className="card h-full p-7">
            <I className="text-tomato"/>
            <h3 className="mt-4 text-xl font-bold">{t}</h3>
            <p className="mt-2 text-char/70">{d}</p>
          </div>
        </Reveal>)}
      </div>
    </Section>

    <section className="mx-auto max-w-7xl px-5 pb-20">
      <div className="grid gap-6 md:grid-cols-2">
        <Reveal>
          <div className="group overflow-hidden rounded-[2rem] shadow-sm ring-1 ring-char/5">
            <Img src={IMG.dough} alt="Chef's floured hands kneading fresh pizza dough on a prep table" className="h-72 w-full transition-transform duration-700 ease-out group-hover:scale-105 sm:h-80"/>
          </div>
        </Reveal>
        <Reveal delay={.1}>
          <div className="group overflow-hidden rounded-[2rem] shadow-sm ring-1 ring-char/5">
            <Img src={IMG.kitchen} alt="Guests sharing freshly baked wood-fired pizza around a warm wooden table at Pizza House" className="h-72 w-full transition-transform duration-700 ease-out group-hover:scale-105 sm:h-80"/>
          </div>
        </Reveal>
      </div>
    </section>
  </>
}

export function Contact(){
  const {toast}=useApp()
  const [f,setF]=useState({name:'',email:'',message:''})
  const [e,setE]=useState({})
  const submit=ev=>{
    ev.preventDefault()
    const x={}
    if(!f.name.trim())x.name='Enter your name.'
    if(!/^\S+@\S+\.\S+$/.test(f.email))x.email='Enter a valid email address.'
    if(f.message.trim().length<10)x.message='Write at least 10 characters.'
    setE(x)
    if(!Object.keys(x).length)toast('Form is valid, but sending is not connected yet.','info')
  }
  return <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-2">
    <div>
      <h1 className="text-5xl font-black">Get in touch</h1>
      <p className="mt-3 text-char/70">Questions, catering or feedback? Send us a note.</p>
      <form noValidate onSubmit={submit} className="mt-8 space-y-4">
        <Field label="Name" value={f.name} onChange={ev=>setF({...f,name:ev.target.value})} error={e.name}/>
        <Field label="Email" type="email" value={f.email} onChange={ev=>setF({...f,email:ev.target.value})} error={e.email}/>
        <label className="block text-sm font-medium">Message<textarea rows={5} className={`input mt-1 ${e.message?'!border-tomato':''}`} value={f.message} onChange={ev=>setF({...f,message:ev.target.value})}/>{e.message&&<span className="text-xs text-tomato">{e.message}</span>}</label>
        <Btn type="submit">Send message</Btn>
      </form>
    </div>
    <div className="space-y-6">
      <div className="card group overflow-hidden">
        <div className="aspect-[16/9] overflow-hidden bg-char/5">
          <Img src={IMG.kitchen} alt="Friends enjoying wood-fired pizza in the Pizza House dining room" className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-105"/>
        </div>
        <div className="space-y-4 p-7">
          {[[MapPin,'12 Clifton Road, Sukkur, Sindh'],[Phone,'+92 300 000 0000'],[Clock,'Daily 11:00 – 23:00']].map(([I,t])=><p key={t} className="flex items-center gap-3"><I className="text-tomato"/>{t}</p>)}
        </div>
      </div>
      <div className="grid h-56 place-items-center rounded-3xl border-2 border-dashed border-char/20 bg-white/60 text-char/50">
        <span className="flex items-center gap-2"><MapPin/>Map placeholder</span>
      </div>
    </div>
  </div>
}
