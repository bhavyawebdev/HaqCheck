import React, {useEffect, useState} from 'react';
import {AudioLines, Menu, X, Mic} from 'lucide-react';
import {Home, Directory, Guide, Assistant} from './product';
import {SERVICES} from './data/servicesData';
export function Brand(){return <span className="brand"><span className="brand-icon"><AudioLines size={23}/></span>haqcheck<span className="brand-period">.</span></span>;}
export default function App(){
 const [menu,setMenu]=useState(false);
 const path=location.pathname.replace(/\/$/,'')||'/';
 const id=new URLSearchParams(location.search).get('service');
 const service=SERVICES.find(s=>s.id===id)||SERVICES[0];
 const known=['/','/services','/guidance','/assistant'].includes(path);
 useEffect(()=>{document.title=({'/':'Your rights. Your next step.','/services':'Find a service','/guidance':service.title,'/assistant':'Ask HaqCheck'}[path]||'Page not found')+' · HaqCheck';if(location.hash==='#how-it-works')document.getElementById('how-it-works')?.scrollIntoView();},[path,service.title]);
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[]);
 return <div className="site"><header className="header"><div className="wrap header-row"><a href="#content" className="skip">Skip to content</a><a href="/" aria-label="HaqCheck home"><Brand/></a><nav className="desktop-nav" aria-label="Main navigation"><a href="/" aria-current={path==='/'?'page':undefined}>Home</a><a href="/services" aria-current={path==='/services'||path==='/guidance'?'page':undefined}>Services</a><a href="/#how-it-works">How it works</a></nav><a className="button primary header-cta" href="/assistant"><Mic size={17}/>Ask HaqCheck</a><button className="menu-button" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} aria-controls="mobile-nav" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div>{menu&&<nav id="mobile-nav" className="wrap mobile-nav" aria-label="Mobile navigation"><a href="/">Home</a><a href="/services">Services</a><a href="/#how-it-works" onClick={()=>setMenu(false)}>How it works</a><a href="/assistant">Ask HaqCheck</a></nav>}</header><main id="content" tabIndex={-1}>
 {path==='/'&&<Home/>}{path==='/services'&&<Directory/>}{path==='/guidance'&&<div className="wrap page"><Guide service={service}/></div>}{path==='/assistant'&&<Assistant service={service}/>}
 {!known&&<div className="wrap page empty"><h1>That page isn’t here.</h1><p>Find your next step in the service directory.</p><a className="button primary" href="/services">Explore services</a></div>}
 </main><footer><div className="wrap footer-top"><div><a href="/"><Brand/></a><p>A little clarity. A confident next step.</p></div><nav aria-label="Footer navigation"><a href="/services">Explore services</a><a href="/#how-it-works">How it works</a><a href="/assistant">Voice assistant</a></nav></div><div className="wrap footer-bottom"><span>Independent civic guidance. Not a government website.</span><span>Made for everyday questions.</span></div></footer></div>;
}
