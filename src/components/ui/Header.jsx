import {useLanguage,arabicLabels} from '../../explore/Language';
import {Logo,Shell,Theme,sections} from '../../desk/Shell';
import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import './navigation.css';

const links = [
  ['Accueil','/'], ['Mission','/about-mission-universe'], ['Projets','/projects-gallery'],
  ['Communauté','/community-stories'], ['Tableau de bord','/impact-dashboard'], ['Contact','/contact-connect'], ['Membres','/membres']
];

export default function Header() {
  const [open,setOpen] = useState(false);
  const {ar,toggle:change}=useLanguage();
  const toggle = useRef(null);
  const {pathname} = useLocation();
  const current=(pathname.replace(/\/+$/,'')||'/').toLowerCase()
  if(sections.some(([url])=>url===current))return <Shell members={links.some(([,url])=>url==='/membres')}/>
  const pages=links.filter(([,url])=>!sections.some(([key])=>key===url))
  pages.splice(3,0,['Explorer','/explorer'],['Événements','/evenements'])
  return <header className="amj-nav site-six" onKeyDown={e=>{
    if(e.key==='Escape'){setOpen(false);toggle.current.focus()}
  }} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
   <div><Logo/>
    <button ref={toggle} aria-controls="amj-links" aria-label={ar?"القائمة":"Menu"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    <nav id="amj-links" aria-label={ar?"القائمة الرئيسية":"Navigation principale"} data-open={open}>
      {pages.map(([label,url])=><Link key={url} to={url} onClick={()=>setOpen(false)} aria-current={(current==='/homepage'?'/':current)===url?'page':undefined}>{ar?arabicLabels[label]:label}</Link>)}
    </nav>
    <div className="amj-controls"><button className="xlang" lang={ar?"fr":"ar"} onClick={()=>{change();setOpen(false)}}>{ar?"FR":"العربية"}</button><Theme/><Link className="amj-join" to="/gestion">{ar?"الإدارة":"Gestion"} <ArrowUpRight size={16}/></Link></div>
   </div>
  </header>
}
