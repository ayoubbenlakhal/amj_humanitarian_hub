import React,{useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,ChevronLeft,ChevronRight,MapPin} from 'lucide-react';
import Header from '../components/ui/Header';
import ContactForm from '../pages/contact-connect/components/ContactForm';
import {useProjects,totals,fmt} from './store';
import {Cards,Ring} from './Board';

export function Focus({list}){
  const [index,set]=useState(0);
  if(!list.length)return <Link className="ma-primary" to="/impact-dashboard">Créer le premier projet</Link>;
  const i=index%list.length,p=list[i];
  return <div className="local-focus">
    <div className="local-orbit" key={p.id}><Ring data={p}/></div>
    <div className="atlas-card">
      <button aria-label="Projet précédent" onClick={()=>set((i+list.length-1)%list.length)}><ChevronLeft/></button>
      <Link aria-live="polite" to={'/projects-gallery?project='+p.id}>
        <small>{p.city} · {i+1} / {list.length}{p.demo?' · Exemple':''}</small>
        <strong>{p.title} <ArrowUpRight size={18}/></strong>
        {fmt(p.raised)} / {fmt(p.goal)} MAD
      </Link>
      <button aria-label="Projet suivant" onClick={()=>set((i+1)%list.length)}><ChevronRight/></button>
    </div>
  </div>;
}

export function LocalPage({contact=false}){
  const {list}=useProjects();
  const total=totals(list);
  return <><Header/><main className={contact?'ma-contact':'ma'}>
    <div className="ma-wrap">
      <small>AMJ · MAROC</small>
      <h1>{contact?'Contacter AMJ':'Notre mission au Maroc'}</h1>
      {contact?<p>Pour rejoindre une équipe, indiquez votre ville, vos disponibilités et vos compétences.</p>:<>
        <p>AMJ rassemble des jeunes bénévoles autour de projets de proximité au Maroc. Éducation, santé, solidarité et environnement sont au cœur de nos actions.</p>
        <div className="ma-panel"><h2>Comment participer ?</h2>
          <p>Choisissez un projet dans votre ville, puis contactez notre équipe pour proposer votre aide. Vous pouvez aussi présenter une idée pour votre quartier.</p>
          <div className="ma-buttons" style={{marginTop:18}}><Link className="ma-primary" to="/contact-connect?type=volunteer">Devenir bénévole</Link>
          <Link className="ma-primary" to="/contact-connect?type=project">Proposer un projet</Link></div>
        </div>
        <h2>Les équipes sur le terrain</h2>
        <p>{fmt(total.hours)} heures de bénévolat enregistrées. {list.some(p=>p.demo)&&'Données de démonstration incluses.'}</p>
        <Cards list={list}/>
      </>}
    </div>
    {contact&&<div className="bg-background"><ContactForm/></div>}
  </main></>;
}
export function Featured(){
  const [offset,move]=useState(0);
  const {list}=useProjects();
  return <section className="ma" style={{minHeight:0,paddingTop:56}}><div className="ma-wrap">
    <small><MapPin className="inline" size={17}/> MAROC</small>
    <div className="ma-row">
      <h2>Nos projets de proximité</h2>
      {list.length>3&&<div className="ma-buttons">
        <button aria-label="Projet précédent" onClick={()=>move((offset+list.length-1)%list.length)}><ChevronLeft size={18}/></button>
        <button aria-label="Projet suivant" onClick={()=>move((offset+1)%list.length)}><ChevronRight size={18}/></button>
      </div>}
    </div>
    <div aria-live="polite"><Cards list={list.slice(0,3).map((_,i)=>list[(offset+i)%list.length])}/></div>
    <Link className="ma-primary" to="/projects-gallery">Tous les projets <ArrowUpRight size={18}/></Link>
  </div></section>;
}
