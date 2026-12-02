import {useState} from 'react'
import {useNavigate,Link} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {Eye,EyeOff,Pizza} from 'lucide-react'
import {Field,Btn,Img} from '../ui'
import {IMG} from '../data'
import {useApp,API} from '../context'

export default function Auth(){
  const [reg,setReg]=useState(false),[f,setF]=useState({name:'',email:'',password:'',confirm:''}),[err,setErr]=useState({}),[show,setShow]=useState(false),[loading,setLoading]=useState(false),nav=useNavigate(),{toast,saveUser}=useApp()
  const set=k=>e=>setF({...f,[k]:e.target.value})

  const submit=async e=>{
    e.preventDefault()
    const x={}
    if(reg&&f.name.trim().length<2)x.name='Enter your full name.'
    if(!/^\S+@\S+\.\S+$/.test(f.email))x.email='Enter a valid email address.'
    if(f.password.length<8)x.password='Use at least 8 characters.'
    if(reg&&f.confirm!==f.password)x.confirm='Passwords do not match.'
    setErr(x);if(Object.keys(x).length)return

    setLoading(true)
    try{
      const url=reg?`${API}/auth/register`:`${API}/auth/login`
      const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)})
      const data=await res.json()
      if(!res.ok)throw new Error(data.error||'Authentication failed')
      saveUser(data)
      toast(reg?`Welcome to Pizza House, ${data.name}!`:`Welcome back, ${data.name}!`)
      nav('/dashboard')
    }catch(error){
      toast(error.message,'info')
    }finally{setLoading(false)}
  }

  return <div className="grid min-h-screen lg:grid-cols-2"><div className="relative hidden overflow-hidden lg:block"><Img src={IMG.story} alt="Wood-fired artisan pizza resting beside glowing brick oven embers" priority className="absolute inset-0 h-full w-full"/><div className="absolute inset-0 bg-gradient-to-t from-char/80 to-transparent"/><p className="absolute bottom-12 left-12 max-w-sm font-display text-4xl font-bold text-white">Your next slice is a few taps away.</p></div>
  <div className="grid place-items-center p-6"><div className="w-full max-w-md"><Link to="/" className="mb-8 flex items-center gap-2 font-display text-2xl font-black text-tomato"><Pizza/>Pizza House</Link>
  <div className="mb-6 flex rounded-full bg-white p-1">{[['Sign in',false],['Create account',true]].map(([l,v])=><button key={l} onClick={()=>{setReg(v);setErr({})}} className={`relative flex-1 rounded-full py-2 font-medium ${reg===v?'text-white':''}`}>{reg===v&&<motion.span layoutId="auth-t" className="absolute inset-0 rounded-full bg-tomato"/>}<span className="relative">{l}</span></button>)}</div>
  <AnimatePresence mode="wait"><motion.form key={reg} noValidate onSubmit={submit} initial={{opacity:0,x:reg?30:-30}} animate={{opacity:1,x:0}} exit={{opacity:0}} className="space-y-4">
  <h1 className="text-3xl font-bold">{reg?'Create your account':'Welcome back'}</h1>
  {reg&&<Field label="Full name" value={f.name} onChange={set('name')} error={err.name}/>}
  <Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email}/>
  <div className="relative"><Field label="Password" type={show?'text':'password'} value={f.password} onChange={set('password')} error={err.password}/><button type="button" aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)} className="absolute right-3 top-8 text-char/60">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
  {reg&&<Field label="Confirm password" type={show?'text':'password'} value={f.confirm} onChange={set('confirm')} error={err.confirm}/>}
  <Btn type="submit" disabled={loading} className="w-full">{loading?'Please wait...':reg?'Create account':'Sign in'}</Btn></motion.form></AnimatePresence></div></div></div>
}