import {useState,useEffect} from 'react'
import {Routes,Route,useLocation} from 'react-router-dom'
import {AnimatePresence,motion} from 'framer-motion'
import {Navbar,Footer,CartDrawer,Toasts,Loader} from './layout'
import Home from './pages/Home';import Menu from './pages/Menu';import Cart from './pages/Cart';import Auth from './pages/Auth'
import {Dashboard,Admin} from './pages/Dashboards';import {About,Contact} from './pages/Static'

const Page=({children})=><main>{children}</main>

export default function App(){
  const loc=useLocation(),[loading,setLoading]=useState(true)
  useEffect(()=>{const t=setTimeout(()=>setLoading(false),900);return()=>clearTimeout(t)},[])
  useEffect(()=>{window.scrollTo(0,0)},[loc.pathname])
  const bare=loc.pathname==='/login'||loc.pathname.startsWith('/admin')
  return <>
    <AnimatePresence>{loading&&<Loader/>}</AnimatePresence>
    {!bare&&<Navbar/>}<CartDrawer/><Toasts/>
    <Routes>
      {[['/',Home],['/menu',Menu],['/about',About],['/contact',Contact],['/cart',Cart],['/login',Auth],['/dashboard',Dashboard],['/admin',Admin]].map(([p,C])=><Route key={p} path={p} element={<Page><C/></Page>}/>)}
      <Route path="*" element={<Page><div className="py-40 text-center"><h1 className="text-5xl font-bold">Page not found</h1></div></Page>}/>
    </Routes>
    {!bare&&<Footer/>}
  </>
}
